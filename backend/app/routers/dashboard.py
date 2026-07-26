from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Workspace, WorkspaceMember, Project, Task, TaskStatus, ActivityLog
from app.schemas.schemas import DashboardStats, StatusDistribution, PriorityDistribution, ActivityLogOut
from app.auth.dependencies import get_current_user, check_workspace_permission

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    workspace_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(workspace_id, current_user, db)

    total_workspaces = db.query(WorkspaceMember).filter(WorkspaceMember.user_id == current_user.id).count()
    total_projects = db.query(Project).filter(Project.workspace_id == workspace_id).count()

    projects = db.query(Project.id).filter(Project.workspace_id == workspace_id).all()
    project_ids = [p.id for p in projects]

    if not project_ids:
        return DashboardStats(
            total_workspaces=total_workspaces,
            total_projects=0,
            total_tasks=0,
            completed_tasks=0,
            pending_tasks=0,
            productivity_rate=0.0,
            status_distribution=[],
            priority_distribution=[]
        )

    tasks = db.query(Task).filter(Task.project_id.in_(project_ids)).all()
    total_tasks = len(tasks)
    completed_tasks = sum(1 for t in tasks if t.status == TaskStatus.COMPLETED.value)
    pending_tasks = total_tasks - completed_tasks

    productivity_rate = round((completed_tasks / total_tasks * 100), 1) if total_tasks > 0 else 0.0

    # Status distribution
    status_counts = {}
    for t in tasks:
        status_counts[t.status] = status_counts.get(t.status, 0) + 1
    
    status_distribution = [
        StatusDistribution(status=k, count=v) for k, v in status_counts.items()
    ]

    # Priority distribution
    priority_counts = {}
    for t in tasks:
        priority_counts[t.priority] = priority_counts.get(t.priority, 0) + 1

    priority_distribution = [
        PriorityDistribution(priority=k, count=v) for k, v in priority_counts.items()
    ]

    return DashboardStats(
        total_workspaces=total_workspaces,
        total_projects=total_projects,
        total_tasks=total_tasks,
        completed_tasks=completed_tasks,
        pending_tasks=pending_tasks,
        productivity_rate=productivity_rate,
        status_distribution=status_distribution,
        priority_distribution=priority_distribution
    )

@router.get("/activities", response_model=List[ActivityLogOut])
def get_dashboard_activities(
    workspace_id: int,
    limit: int = 15,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(workspace_id, current_user, db)

    activities = db.query(ActivityLog).filter(
        ActivityLog.workspace_id == workspace_id
    ).order_by(ActivityLog.created_at.desc()).limit(limit).all()

    return activities
