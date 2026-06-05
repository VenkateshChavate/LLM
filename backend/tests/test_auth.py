"""
Auth API Tests
Run with: pytest tests/ -v
"""
import pytest
from httpx import AsyncClient
from main import app


@pytest.mark.asyncio
async def test_register():
    async with AsyncClient(app=app, base_url="http://test") as client:
        res = await client.post("/api/auth/register", json={
            "email": "test@example.com",
            "password": "testpassword123",
            "full_name": "Test User"
        })
        assert res.status_code == 200
        data = res.json()
        assert "access_token" in data
        assert "user" in data


@pytest.mark.asyncio
async def test_login():
    async with AsyncClient(app=app, base_url="http://test") as client:
        res = await client.post("/api/auth/login", json={
            "email": "test@example.com",
            "password": "testpassword123"
        })
        assert res.status_code == 200
        assert "access_token" in res.json()


@pytest.mark.asyncio
async def test_health():
    async with AsyncClient(app=app, base_url="http://test") as client:
        res = await client.get("/api/health")
        assert res.status_code == 200
        assert res.json()["status"] == "healthy"
