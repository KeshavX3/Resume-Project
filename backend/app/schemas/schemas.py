from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    avatar_url: Optional[str] = None
    bio: Optional[str] = None

class UserCreate(UserBase):
    password: str = Field(min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=6)

class UserOut(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut

class TokenData(BaseModel):
    user_id: Optional[int] = None

# Workspace Schemas
class WorkspaceBase(BaseModel):
    name: str
    description: Optional[str] = None

class WorkspaceCreate(WorkspaceBase):
    pass

class WorkspaceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class WorkspaceMemberOut(BaseModel):
    id: int
    user_id: int
    workspace_id: int
    role: str
    joined_at: datetime
    user: UserOut

    class Config:
        from_attributes = True

class WorkspaceOut(WorkspaceBase):
    id: int
    slug: str
    owner_id: int
    created_at: datetime
    updated_at: datetime
    owner: UserOut
    member_count: Optional[int] = 0

    class Config:
        from_attributes = True

class AddWorkspaceMember(BaseModel):
    email: EmailStr
    role: str = "Member"

class UpdateWorkspaceMemberRole(BaseModel):
    role: str

# Project Schemas
class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    status: str = "Planning"
    priority: str = "Medium"
    deadline: Optional[datetime] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    deadline: Optional[datetime] = None

class ProjectOut(ProjectBase):
    id: int
    workspace_id: int
    created_by: int
    created_at: datetime
    updated_at: datetime
    task_count: Optional[int] = 0
    completed_task_count: Optional[int] = 0

    class Config:
        from_attributes = True

# Task Schemas
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    priority: str = "Medium"
    status: str = "Todo"
    due_date: Optional[datetime] = None
    assigned_to_id: Optional[int] = None

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None
    due_date: Optional[datetime] = None
    assigned_to_id: Optional[int] = None

class TaskStatusUpdate(BaseModel):
    status: str

class TaskAssignUpdate(BaseModel):
    assigned_to_id: Optional[int] = None

class TaskOut(TaskBase):
    id: int
    project_id: int
    created_by_id: int
    created_at: datetime
    updated_at: datetime
    assignee: Optional[UserOut] = None
    creator: UserOut
    project_name: Optional[str] = None

    class Config:
        from_attributes = True

# Notification Schemas
class NotificationOut(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    type: str
    is_read: bool
    link: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Activity Log Schemas
class ActivityLogOut(BaseModel):
    id: int
    workspace_id: int
    user_id: int
    action: str
    entity_type: str
    entity_id: Optional[int] = None
    details: Optional[str] = None
    created_at: datetime
    user: UserOut

    class Config:
        from_attributes = True

# Dashboard Stats Schema
class StatusDistribution(BaseModel):
    status: str
    count: int

class PriorityDistribution(BaseModel):
    priority: str
    count: int

class DashboardStats(BaseModel):
    total_workspaces: int
    total_projects: int
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    productivity_rate: float
    status_distribution: List[StatusDistribution]
    priority_distribution: List[PriorityDistribution]

# Global Search
class SearchResultItem(BaseModel):
    id: int
    type: str  # "project", "task", "member"
    title: str
    subtitle: Optional[str] = None
    link: str
