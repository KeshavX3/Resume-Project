from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import User, Project, Task, TaskStatus, Notification, NotificationType, ActivityLog, WorkspaceMember
from app.schemas.schemas import TaskCreate, TaskUpdate, TaskOut, TaskStatusUpdate, TaskAssignUpdate
from app.auth.dependencies import get_current_user, check_workspace_permission

router = APIRouter(tags=["Tasks"])

@router.get("/projects/{project_id}/tasks", response_model=List[TaskOut])
def list_project_tasks(
    project_id: int,
    status_filter: Optional[str] = None,
    priority_filter: Optional[str] = None,
    assignee_id: Optional[int] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = "due_date",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")
        
    check_workspace_permission(proj.workspace_id, current_user, db)
    
    query = db.query(Task).filter(Task.project_id == project_id)
    if status_filter:
        query = query.filter(Task.status == status_filter)
    if priority_filter:
        query = query.filter(Task.priority == priority_filter)
    if assignee_id:
        query = query.filter(Task.assigned_to_id == assignee_id)
    if search:
        query = query.filter(Task.title.ilike(f"%{search}%"))

    if sort_by == "priority":
        # Custom ordering if needed or standard
        query = query.order_by(Task.priority.desc(), Task.created_at.desc())
    elif sort_by == "title":
        query = query.order_by(Task.title.asc())
    else:
        query = query.order_by(Task.due_date.asc().nulls_last(), Task.created_at.desc())

    tasks = query.all()
    
    res = []
    for t in tasks:
        t_out = TaskOut.model_validate(t)
        t_out.project_name = proj.name
        res.append(t_out)
    return res

@router.get("/workspaces/{workspace_id}/all-tasks", response_model=List[TaskOut])
def list_workspace_tasks(
    workspace_id: int,
    status_filter: Optional[str] = None,
    priority_filter: Optional[str] = None,
    search: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    check_workspace_permission(workspace_id, current_user, db)
    
    projects = db.query(Project.id).filter(Project.workspace_id == workspace_id).all()
    project_ids = [p.id for p in projects]

    if not project_ids:
        return []

    query = db.query(Task).filter(Task.project_id.in_(project_ids))
    if status_filter:
        query = query.filter(Task.status == status_filter)
    if priority_filter:
        query = query.filter(Task.priority == priority_filter)
    if search:
        query = query.filter(Task.title.ilike(f"%{search}%"))

    tasks = query.order_by(Task.created_at.desc()).all()
    
    # Pre-fetch project names map
    proj_map = {p.id: p.name for p in db.query(Project).filter(Project.id.in_(project_ids)).all()}
    
    res = []
    for t in tasks:
        t_out = TaskOut.model_validate(t)
        t_out.project_name = proj_map.get(t.project_id, "")
        res.append(t_out)
    return res

@router.post("/projects/{project_id}/tasks", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
def create_task(
    project_id: int,
    task_in: TaskCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    proj = db.query(Project).filter(Project.id == project_id).first()
    if not proj:
        raise HTTPException(status_code=404, detail="Project not found")

    check_workspace_permission(proj.workspace_id, current_user, db)

    task = Task(
        project_id=project_id,
        title=task_in.title,
        description=task_in.description,
        priority=task_in.priority,
        status=task_in.status,
        due_date=task_in.due_date,
        assigned_to_id=task_in.assigned_to_id,
        created_by_id=current_user.id
    )
    db.add(task)
    db.commit()
    db.refresh(task)

    # Notification if assigned
    if task.assigned_to_id and task.assigned_to_id != current_user.id:
        notif = Notification(
            user_id=task.assigned_to_id,
            title="New Task Assigned",
            message=f"You were assigned to task '{task.title}' in project '{proj.name}'",
            type=NotificationType.TASK_ASSIGNED.value,
            link=f"/projects/{proj.id}"
        )
        db.add(notif)

    # Activity log
    act = ActivityLog(
        workspace_id=proj.workspace_id,
        user_id=current_user.id,
        action="created task",
        entity_type="task",
        entity_id=task.id,
        details=f"Created task '{task.title}'"
    )
    db.add(act)
    db.commit()

    t_out = TaskOut.model_validate(task)
    t_out.project_name = proj.name
    return t_out

@router.put("/tasks/{id}", response_model=TaskOut)
def update_task(
    id: int,
    task_in: TaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    proj = db.query(Project).filter(Project.id == task.project_id).first()
    check_workspace_permission(proj.workspace_id, current_user, db)

    old_assignee = task.assigned_to_id

    if task_in.title is not None:
        task.title = task_in.title
    if task_in.description is not None:
        task.description = task_in.description
    if task_in.priority is not None:
        task.priority = task_in.priority
    if task_in.status is not None:
        task.status = task_in.status
    if task_in.due_date is not None:
        task.due_date = task_in.due_date
    if task_in.assigned_to_id is not None:
        task.assigned_to_id = task_in.assigned_to_id

    # Notify if assignee changed
    if task.assigned_to_id and task.assigned_to_id != old_assignee and task.assigned_to_id != current_user.id:
        notif = Notification(
            user_id=task.assigned_to_id,
            title="Task Assigned",
            message=f"You were assigned to task '{task.title}' in project '{proj.name}'",
            type=NotificationType.TASK_ASSIGNED.value,
            link=f"/projects/{proj.id}"
        )
        db.add(notif)

    db.commit()
    db.refresh(task)

    t_out = TaskOut.model_validate(task)
    t_out.project_name = proj.name
    return t_out

@router.patch("/tasks/{id}/status", response_model=TaskOut)
def update_task_status(
    id: int,
    status_in: TaskStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    proj = db.query(Project).filter(Project.id == task.project_id).first()
    check_workspace_permission(proj.workspace_id, current_user, db)

    old_status = task.status
    task.status = status_in.status

    # Activity log for status change
    act = ActivityLog(
        workspace_id=proj.workspace_id,
        user_id=current_user.id,
        action=f"moved task to {status_in.status}",
        entity_type="task",
        entity_id=task.id,
        details=f"Status changed from {old_status} to {status_in.status}"
    )
    db.add(act)

    db.commit()
    db.refresh(task)

    t_out = TaskOut.model_validate(task)
    t_out.project_name = proj.name
    return t_out

@router.delete("/tasks/{id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(Task).filter(Task.id == id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    proj = db.query(Project).filter(Project.id == task.project_id).first()
    check_workspace_permission(proj.workspace_id, current_user, db)

    db.delete(task)
    db.commit()
    return None
