from typing import List
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Project, Task, WorkspaceMember
from app.schemas.schemas import SearchResultItem
from app.auth.dependencies import get_current_user, check_workspace_permission

router = APIRouter(prefix="/search", tags=["Global Search"])

@router.get("", response_model=List[SearchResultItem])
def global_search(
    q: str = Query(..., min_length=1),
    workspace_id: int = Query(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(workspace_id, current_user, db)
    
    query = q.strip().lower()
    results = []

    # 1. Projects
    projects = db.query(Project).filter(
        Project.workspace_id == workspace_id,
        Project.name.ilike(f"%{query}%")
    ).limit(5).all()

    for p in projects:
        results.append(SearchResultItem(
            id=p.id,
            type="project",
            title=p.name,
            subtitle=f"Status: {p.status} | Priority: {p.priority}",
            link=f"/projects/{p.id}"
        ))

    # 2. Tasks
    project_ids = [pr.id for pr in db.query(Project.id).filter(Project.workspace_id == workspace_id).all()]
    if project_ids:
        tasks = db.query(Task).filter(
            Task.project_id.in_(project_ids),
            Task.title.ilike(f"%{query}%")
        ).limit(10).all()

        for t in tasks:
            results.append(SearchResultItem(
                id=t.id,
                type="task",
                title=t.title,
                subtitle=f"Status: {t.status} | Priority: {t.priority}",
                link=f"/projects/{t.project_id}?task={t.id}"
            ))

    # 3. Members
    memberships = db.query(WorkspaceMember).filter(WorkspaceMember.workspace_id == workspace_id).all()
    user_ids = [m.user_id for m in memberships]

    users = db.query(User).filter(
        User.id.in_(user_ids),
        (User.full_name.ilike(f"%{query}%")) | (User.email.ilike(f"%{query}%"))
    ).limit(5).all()

    for u in users:
        results.append(SearchResultItem(
            id=u.id,
            type="member",
            title=u.full_name,
            subtitle=u.email,
            link=f"/workspaces/{workspace_id}/members"
        ))

    return results
