#!/usr/bin/env python3
"""
Notion MCP Server
Provides MCP (Model Context Protocol) interface for Notion API operations
with dry-run mode for safe testing.
"""

import os
import sys
import json
import argparse
from datetime import datetime
from typing import Optional, Dict, Any, List
from dataclasses import dataclass

# Notion API client (placeholder - would use actual notion-client)
try:
    from notion_client import Client
    NOTION_AVAILABLE = True
except ImportError:
    NOTION_AVAILABLE = False


@dataclass
class Config:
    """MCP Server Configuration"""
    api_key: str = ""
    database_id: str = ""
    dry_run: bool = True  # Default to dry-run for safety
    log_level: str = "INFO"


class NotionMCPServer:
    """MCP Server for Notion Tasks operations"""
    
    def __init__(self, config: Optional[Config] = None):
        self.config = config or Config()
        self.client = None
        self._setup_client()
    
    def _setup_client(self):
        """Initialize Notion client if API key available"""
        if NOTION_AVAILABLE and self.config.api_key:
            self.client = Client(auth=self.config.api_key)
        elif self.config.dry_run:
            print(f"[DRY-RUN] Notion client not initialized (dry-run mode)")
    
    def log_action(self, action: str, details: Dict[str, Any]):
        """Log an action (or simulate in dry-run)"""
        timestamp = datetime.now().isoformat()
        log_entry = {
            "timestamp": timestamp,
            "action": action,
            "dry_run": self.config.dry_run,
            "details": details
        }
        
        if self.config.dry_run:
            print(f"[DRY-RUN] {action}: {json.dumps(details)}")
        else:
            print(f"[LIVE] {action}: {json.dumps(details)}")
        
        return log_entry
    
    def query_tasks(self, filters: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        """Query tasks from Notion database"""
        action = "query_tasks"
        params = {"filters": filters or {}}
        
        self.log_action(action, params)
        
        if self.config.dry_run:
            # Return mock response
            return {
                "status": "dry_run_success",
                "action": action,
                "response": {
                    "results": [],
                    "has_more": False,
                    "next_cursor": None
                }
            }
        
        # Actual Notion API call (when implemented)
        try:
            response = self.client.databases.query(
                database_id=self.config.database_id,
                **params
            )
            return {
                "status": "success",
                "response": response
            }
        except Exception as e:
            return {
                "status": "error",
                "error": str(e)
            }
    
    def create_task(self, task_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new task in Notion"""
        action = "create_task"
        self.log_action(action, task_data)
        
        if self.config.dry_run:
            return {
                "status": "dry_run_success",
                "action": action,
                "response": {
                    "id": f"mock-{datetime.now().timestamp()}",
                    "created": True,
                    "properties": task_data
                }
            }
        
        # Actual Notion API call
        try:
            response = self.client.pages.create(
                parent={"database_id": self.config.database_id},
                properties=self._format_task_properties(task_data)
            )
            return {
                "status": "success",
                "response": response
            }
        except Exception as e:
            return {
                "status": "error",
                "error": str(e)
            }
    
    def update_task(self, task_id: str, updates: Dict[str, Any]) -> Dict[str, Any]:
        """Update an existing task"""
        action = "update_task"
        params = {"task_id": task_id, "updates": updates}
        
        self.log_action(action, params)
        
        if self.config.dry_run:
            return {
                "status": "dry_run_success",
                "action": action,
                "response": {
                    "id": task_id,
                    "updated": True
                }
            }
        
        try:
            response = self.client.pages.update(
                page_id=task_id,
                properties=self._format_task_properties(updates)
            )
            return {
                "status": "success",
                "response": response
            }
        except Exception as e:
            return {
                "status": "error",
                "error": str(e)
            }
    
    def _format_task_properties(self, task_data: Dict[str, Any]) -> Dict[str, Any]:
        """Format task data to Notion properties format"""
        properties = {}
        
        if "title" in task_data:
            properties["Name"] = {
                "title": [{"text": {"content": task_data["title"]}}]
            }
        
        if "status" in task_data:
            status_map = {
                "Not Started": "Not Started",
                "In Progress": "In Progress",
                "Done": "Done",
                "Blocked": "Blocked",
                "Waiting": "Waiting"
            }
            properties["Status"] = {
                "select": {"name": status_map.get(task_data["status"], "Not Started")}
            }
        
        if "priority" in task_data:
            properties["Priority"] = {
                "select": {"name": task_data["priority"]}
            }
        
        if "due_date" in task_data:
            properties["Due Date"] = {
                "date": {"start": task_data["due_date"]}
            }
        
        if "tags" in task_data:
            tags = [{"name": tag} for tag in task_data["tags"]] if isinstance(task_data["tags"], list) else []
            properties["Tags"] = {"multi_select": tags}
        
        if "estimate" in task_data:
            properties["Estimate"] = {
                "number": task_data["estimate"]
            }
        
        return properties


def load_config() -> Config:
    """Load configuration from environment or defaults"""
    return Config(
        api_key=os.environ.get("NOTION_API_KEY", ""),
        database_id=os.environ.get("NOTION_DATABASE_ID", ""),
        dry_run=os.environ.get("NOTION_DRY_RUN", "true").lower() == "true",
        log_level=os.environ.get("NOTION_LOG_LEVEL", "INFO")
    )


def main():
    """CLI entry point"""
    parser = argparse.ArgumentParser(description="Notion MCP Server")
    parser.add_argument("--mode", choices=["server", "cli"], default="cli",
                        help="Run as MCP server or CLI tool")
    parser.add_argument("--dry-run", action="store_true", default=None,
                        help="Enable dry-run mode")
    parser.add_argument("--api-key", help="Notion API key")
    parser.add_argument("--database-id", help="Notion database ID")
    
    args = parser.parse_args()
    
    config = load_config()
    if args.dry_run is not None:
        config.dry_run = args.dry_run
    if args.api_key:
        config.api_key = args.api_key
    if args.database_id:
        config.database_id = args.database_id
    
    server = NotionMCPServer(config)
    
    if args.mode == "cli":
        # CLI mode - demonstrate capabilities
        print("\n🔧 Notion MCP Server - CLI Mode\n")
        print(f"Dry-Run: {config.dry_run}")
        print(f"Database ID: {config.database_id or 'not set'}\n")
        
        # Demo query
        print("1. Querying tasks...")
        result = server.query_tasks({"status": {"equals": "In Progress"}})
        print(f"   Result: {result['status']}\n")
        
        # Demo create
        print("2. Creating task (dry-run preview)...")
        result = server.create_task({
            "title": "Test Task from MCP",
            "status": "Not Started",
            "priority": "Medium",
            "tags": ["test", "mcp"]
        })
        print(f"   Result: {result['status']}\n")
        
        print("✅ MCP Server ready")
    else:
        # Server mode - would run MCP protocol handler
        print("MCP Server mode not yet implemented")
        sys.exit(1)


if __name__ == "__main__":
    main()
