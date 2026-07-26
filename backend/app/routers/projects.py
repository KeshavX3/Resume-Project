from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Project, Task, TaskStatus, WorkspaceMember, ActivityLog, ProjectMember
from app.schemas.schemas import ProjectCreate, ProjectUpdate, ProjectOut, UserOut
from app.auth.dependencies import get_current_user, check_workspace_permission

router = APIRouter(tags=["Projects"])

@router.get("/workspaces/{workspace_id}/projects", response_model=List[ProjectOut])
def list_workspace_projects(
    workspace_id: int,
    status_filter: Optional[str] = None,
    priority_filter: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(workspace_id, current_user, db)
    
    query = db.query(Project).filter(Project.workspace_id == workspace_id)
    if status_filter:
        query = query.filter(Project.status == status_filter)
    if priority_filter:
        query = query.filter(Project.priority == priority_filter)
    if search:
        query = query.filter(Project.name.ilike(f"%{search}%"))
        
    projects = query.order_by(Project.created_at.desc()).all()
    
    res = []
    for proj in projects:
        p_out = ProjectOut.model_validate(proj)
        p_out.task_count = db.query(Task).filter(Task.project_id == proj.id).count()
        p_out.completed_task_count = db.query(Task).filter(
            Task.project_id == proj.id,
            Task.status == TaskStatus.COMPLETED.value
        ).count()
        res.append(p_out)
        
    return res

@router.post("/workspaces/{workspace_id}/projects", response_model=ProjectOut, status_code=status.HTTP_201_CREATED)
def create_project(
    workspace_id: int,
    proj_in: ProjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(workspace_id, current_user, db)
    
    proj = Project(
        workspace_id=workspace_id,
        name=proj_in.name,
        description=proj_in.description,
        status=proj_in.status,
        priority=proj_in.priority,
        deadline=proj_in.deadline,
        created_by=current_user.id
    )
    db.add(proj)
    db.commit()
    db.refresh(proj)
    
    # Auto-add creator as project member
    p_member = ProjectMember(project_id=proj.id, user_id=current_user.id)
    db.add(p_member)

    # Activity Log
    act = ActivityLog(
        workspace_id=workspace_id,
        user_id=current_user.id,
        action="created project",
        entity_type="project",
        entity_id=proj.id,
        details=f"Created project '{proj.name}'"
    )
    db.add(act)
    db.commit()

    p_out = ProjectOut.model_validate(proj)
    p_out.task_count = 0
    p_out.completed_task_count = 0
    return p_out

@router.get("/projects/{id}", response_model=ProjectOut)
def get_project_by_id(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    proj = db.query(Project).filter(Project.id == id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
        
    check_workspace_permission(proj.workspace_id, current_user, db)
    
    p_out = ProjectOut.model_validate(proj)
    p_out.task_count = db.query(Task).filter(Task.project_id == proj.id).count()
    p_out.completed_task_count = db.query(Task).filter(
        Task.project_id == proj.id,
        Task.status == TaskStatus.COMPLETED.value
    ).count()
    return p_out

@router.put("/projects/{id}", response_model=ProjectOut)
def update_project(
    id: int,
    proj_in: ProjectUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    proj = db.query(Project).filter(Project.id == id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
        
    check_workspace_permission(proj.workspace_id, current_user, db)
    
    if proj_in.name is not None:
        proj.name = proj_in.name
    if proj_in.description is not None:
        proj.description = proj_in.description
    if proj_in.status is not None:
        proj.status = proj_in.status
    if proj_in.priority is not None:
        proj.priority = proj_in.priority
    if proj_in.deadline is not None:
        proj.deadline = proj_in.deadline
        
    db.commit()
    db.refresh(proj)
    
    p_out = ProjectOut.model_validate(proj)
    p_out.task_count = db.query(Task).filter(Task.project_id == proj.id).count()
    p_out.completed_task_count = db.query(Task).filter(
        Task.project_id == proj.id,
        Task.status == TaskStatus.COMPLETED.value
    ).count()
    return p_out

@router.delete("/projects/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    proj = db.query(Project).filter(Project.id == id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
        
    check_workspace_permission(proj.workspace_id, current_user, db)
    
    db.delete(proj)
    db.commit()
    return None
