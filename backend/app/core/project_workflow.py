from app.models.project import Project


PROJECT_STATUSES = (
    "submitted",
    "qc",
    "library_prep",
    "sequencing",
    "analysis",
    "delivered",
)

STATUS_PROGRESS = {
    "submitted": 10,
    "qc": 25,
    "library_prep": 45,
    "sequencing": 65,
    "analysis": 85,
    "delivered": 100,
}

STATUS_ETA_DAYS = {
    "submitted": 21,
    "qc": 18,
    "library_prep": 14,
    "sequencing": 10,
    "analysis": 4,
    "delivered": 0,
}


def calculate_project_progress(project: Project) -> int:
    base_progress = STATUS_PROGRESS.get(project.status, 10)
    if not project.samples:
        return base_progress

    completed_samples = sum(1 for sample in project.samples if sample.status == "completed")
    completion_ratio = completed_samples / len(project.samples)
    weighted_progress = base_progress + int(completion_ratio * 15)
    return min(weighted_progress, 100)


def calculate_eta_days(project: Project) -> int:
    return STATUS_ETA_DAYS.get(project.status, 21)
