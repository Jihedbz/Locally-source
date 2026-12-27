use crate::commands::projects::get_managed_project_path;
use crate::types::{AppResult, CleanupItem, CleanupPreview};
use crate::utils::{format_size, get_dir_size};
use std::collections::HashSet;
use std::fs;
use std::path::Path;
use tauri::command;

const TEMP_DIRS: &[&str] = &[
    "node_modules",
    ".cache",
    "dist",
    "build",
    ".next",
    ".nuxt",
    "target", // Rust build directory
    "out",
    "coverage",
    ".pytest_cache",
    "__pycache__",
    ".mypy_cache",
    ".rpt2_cache",
    ".rts2_cache",
    ".eslintcache",
    ".stylelintcache",
    ".parcel-cache",
    ".webpack",
    "bin",
    "obj",    // .NET build directories
    "vendor", // PHP/Composer dependencies
    ".sass-cache",
    ".fusebox",
    ".dynamodb",
    ".serverless",
    ".terraform",
    ".terragrunt-cache",
    ".gradle",
];

const TEMP_FILES: &[&str] = &[
    ".DS_Store",
    "npm-debug.log*",
    "yarn-debug.log*",
    "yarn-error.log*",
    "*.log",
];

fn matches_temp_file(file_name: &str) -> bool {
    TEMP_FILES.iter().any(|pattern| {
        if let Some(ext) = pattern.strip_prefix("*.") {
            file_name.ends_with(&format!(".{}", ext))
        } else if let Some(prefix) = pattern.strip_suffix('*') {
            file_name.starts_with(prefix)
        } else {
            file_name == *pattern
        }
    })
}

fn to_relative_display(root: &Path, target: &Path) -> String {
    target
        .strip_prefix(root)
        .unwrap_or(target)
        .display()
        .to_string()
        .replace('\\', "/")
}

fn collect_cleanup_items(managed_path: &Path) -> AppResult<Vec<CleanupItem>> {
    let temp_dir_set: HashSet<&str> = TEMP_DIRS.iter().copied().collect();
    let mut items = Vec::new();

    collect_dirs_recursive(managed_path, managed_path, &temp_dir_set, &mut items)?;

    if let Ok(entries) = fs::read_dir(managed_path) {
        for entry in entries.flatten() {
            let entry_path = entry.path();
            if !entry_path.is_file() {
                continue;
            }
            if let Some(file_name) = entry_path.file_name().and_then(|n| n.to_str()) {
                if matches_temp_file(file_name) {
                    let size = fs::metadata(&entry_path).map(|m| m.len()).unwrap_or(0);
                    items.push(CleanupItem {
                        path: entry_path.display().to_string().replace('\\', "/"),
                        relative_path: to_relative_display(managed_path, &entry_path),
                        size,
                        is_dir: false,
                    });
                }
            }
        }
    }

    items.sort_by(|a, b| b.size.cmp(&a.size).then_with(|| a.relative_path.cmp(&b.relative_path)));
    Ok(items)
}

fn collect_dirs_recursive(
    root_path: &Path,
    current_path: &Path,
    temp_dir_set: &HashSet<&str>,
    items: &mut Vec<CleanupItem>,
) -> AppResult<()> {
    if let Ok(entries) = fs::read_dir(current_path) {
        for entry in entries.flatten() {
            let path = entry.path();
            if !path.is_dir() {
                continue;
            }

            // Skip symlinks so preview and cleanup never traverse outside the project
            if fs::symlink_metadata(&path)
                .map(|m| m.file_type().is_symlink())
                .unwrap_or(true)
            {
                continue;
            }

            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                if temp_dir_set.contains(dir_name) {
                    let size = get_dir_size(&path).unwrap_or(0);
                    items.push(CleanupItem {
                        path: path.display().to_string().replace('\\', "/"),
                        relative_path: to_relative_display(root_path, &path),
                        size,
                        is_dir: true,
                    });
                } else {
                    collect_dirs_recursive(root_path, &path, temp_dir_set, items)?;
                }
            }
        }
    }
    Ok(())
}

/// Scans a managed project and returns all removable temporary folders and files with their sizes.
#[command]
pub fn preview_clean_project(path: String) -> AppResult<CleanupPreview> {
    log::info!("Previewing cleanup for project at: {}", path);
    let managed_path = get_managed_project_path(&path)?;
    let items = collect_cleanup_items(&managed_path)?;
    let total_size = items.iter().map(|item| item.size).sum();

    Ok(CleanupPreview { items, total_size })
}

/// Recursively removes temporary build directories and files from a managed project.
///
/// When `selected_paths` is provided, only scanned items matching those relative or full paths
/// are deleted.
#[command]
pub fn clean_project(path: String, selected_paths: Option<Vec<String>>) -> AppResult<String> {
    log::info!("Cleaning project at: {}", path);
    let managed_path = get_managed_project_path(&path)?;
    let scanned_items = collect_cleanup_items(&managed_path)?;

    let selected_set: Option<HashSet<String>> = selected_paths.map(|paths| {
        paths
            .into_iter()
            .map(|p| p.replace('\\', "/"))
            .collect()
    });

    let items_to_clean: Vec<CleanupItem> = scanned_items
        .into_iter()
        .filter(|item| match &selected_set {
            Some(set) => set.contains(&item.relative_path) || set.contains(&item.path),
            None => true,
        })
        .collect();

    let mut total_cleaned = 0usize;
    let mut total_size = 0u64;
    let mut errors = Vec::new();

    for item in items_to_clean {
        let target = Path::new(&item.path);
        let remove_result = if item.is_dir {
            fs::remove_dir_all(target)
        } else {
            fs::remove_file(target)
        };

        if let Err(e) = remove_result {
            errors.push(format!("Failed to remove {}: {}", item.relative_path, e));
        } else {
            total_cleaned += 1;
            total_size += item.size;
        }
    }

    let formatted_size = format_size(total_size);
    let result = if total_cleaned > 0 {
        if errors.is_empty() {
            format!("Cleaned {} items ({})", total_cleaned, formatted_size)
        } else {
            format!(
                "Cleaned {} items ({}), but encountered {} errors",
                total_cleaned,
                formatted_size,
                errors.len()
            )
        }
    } else if !errors.is_empty() {
        format!("Nothing cleaned. Encountered {} errors", errors.len())
    } else {
        "No temporary files or directories found to clean".to_string()
    };

    log::info!("Cleanup finished: {}", result);
    Ok(result)
}

#[cfg(test)]
mod tests {
    use super::collect_cleanup_items;
    use std::fs;

    #[test]
    fn collects_cleanup_items_without_recursing_into_matched_dirs() {
        let base = std::env::temp_dir().join(format!("locally_cleanup_test_{}", std::process::id()));
        let _ = fs::remove_dir_all(&base);

        fs::create_dir_all(base.join("node_modules").join("pkg").join("dist"))
            .expect("failed to create nested node_modules/pkg/dist");
        fs::write(
            base.join("node_modules").join("pkg").join("dist").join("index.js"),
            vec![0u8; 64],
        )
        .expect("failed to write nested file");
        fs::create_dir_all(base.join("dist")).expect("failed to create dist");
        fs::write(base.join("dist").join("bundle.js"), vec![0u8; 16]).expect("failed to write dist");
        fs::write(base.join("npm-debug.log.0"), vec![0u8; 8]).expect("failed to write log");

        let items = collect_cleanup_items(&base).expect("failed to collect cleanup items");
        let names: Vec<&str> = items.iter().map(|i| i.relative_path.as_str()).collect();

        assert_eq!(names, vec!["node_modules", "dist", "npm-debug.log.0"]);
        assert_eq!(items[0].size, 64);
        assert_eq!(items[1].size, 16);
        assert_eq!(items[2].size, 8);

        let _ = fs::remove_dir_all(&base);
    }
}
