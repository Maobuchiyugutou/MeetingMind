import asyncio
from datetime import datetime, timedelta

import pytest
from app.api import todos
from app.database import Base, TodoItem, get_db
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine


@pytest.fixture
def todo_api(tmp_path):
    database_path = (tmp_path / "todos.db").as_posix()
    engine = create_async_engine(f"sqlite+aiosqlite:///{database_path}")
    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async def create_tables():
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)

    asyncio.run(create_tables())

    app = FastAPI()
    app.include_router(todos.router, prefix="/api/todos")

    async def override_get_db():
        async with session_factory() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db

    with TestClient(app) as client:
        yield client, session_factory

    asyncio.run(engine.dispose())


def add_todos(session_factory, items):
    async def add():
        async with session_factory() as session:
            session.add_all(items)
            await session.commit()

    asyncio.run(add())


def test_list_todos_orders_all_priorities(todo_api):
    client, session_factory = todo_api
    add_todos(
        session_factory,
        [
            TodoItem(title=priority, priority=priority)
            for priority in ["low", "medium", "critical", "high"]
        ],
    )

    response = client.get("/api/todos/")

    assert response.status_code == 200
    assert [item["priority"] for item in response.json()] == [
        "critical",
        "high",
        "medium",
        "low",
    ]


def test_list_todos_preserves_priority_tie_breakers(todo_api):
    client, session_factory = todo_api
    created_at = datetime(2026, 1, 1, 12, 0, 0)
    add_todos(
        session_factory,
        [
            TodoItem(title="later order", priority="high", order=2.0, created_at=created_at),
            TodoItem(
                title="later creation",
                priority="high",
                order=1.0,
                created_at=created_at + timedelta(minutes=1),
            ),
            TodoItem(title="first", priority="high", order=1.0, created_at=created_at),
        ],
    )

    response = client.get("/api/todos/")

    assert response.status_code == 200
    assert [item["title"] for item in response.json()] == ["first", "later creation", "later order"]


def test_list_todos_sorts_unknown_stored_priority_last(todo_api):
    client, session_factory = todo_api
    add_todos(
        session_factory,
        [
            TodoItem(title="unknown", priority="unknown", order=-100.0),
            TodoItem(title="low", priority="low", order=100.0),
        ],
    )

    response = client.get("/api/todos/")

    assert response.status_code == 200
    assert [item["title"] for item in response.json()] == ["low", "unknown"]
