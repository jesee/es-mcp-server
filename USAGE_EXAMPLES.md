# Elasticsearch MCP Server - 使用示例

这个文档展示了如何使用 Elasticsearch MCP 服务器的各种功能。

## 1. 集群管理

### 检查集群健康状态
```json
{
  "name": "es_health_check",
  "arguments": {}
}
```

### 获取集群信息
```json
{
  "name": "es_cluster_info",
  "arguments": {}
}
```

## 2. 索引管理

### 列出所有索引
```json
{
  "name": "es_list_indices",
  "arguments": {}
}
```

### 按模式列出索引
```json
{
  "name": "es_list_indices",
  "arguments": {
    "pattern": "log-*"
  }
}
```

### 创建索引
```json
{
  "name": "es_create_index",
  "arguments": {
    "index": "products",
    "mappings": {
      "properties": {
        "name": { "type": "text" },
        "description": { "type": "text" },
        "price": { "type": "float" },
        "category": { "type": "keyword" },
        "in_stock": { "type": "boolean" },
        "created_at": { "type": "date" }
      }
    },
    "settings": {
      "number_of_shards": 1,
      "number_of_replicas": 0
    }
  }
}
```

### 删除索引
```json
{
  "name": "es_delete_index",
  "arguments": {
    "index": "temp-index"
  }
}
```

## 3. 文档操作

### 索引文档（自动生成 ID）
```json
{
  "name": "es_index_document",
  "arguments": {
    "index": "products",
    "document": {
      "name": "iPhone 15 Pro",
      "description": "Latest iPhone with titanium design",
      "price": 999.99,
      "category": "Electronics",
      "in_stock": true,
      "created_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

### 索引文档（指定 ID）
```json
{
  "name": "es_index_document",
  "arguments": {
    "index": "products",
    "id": "iphone-15-pro",
    "document": {
      "name": "iPhone 15 Pro",
      "price": 999.99
    }
  }
}
```

### 获取文档
```json
{
  "name": "es_get_document",
  "arguments": {
    "index": "products",
    "id": "iphone-15-pro"
  }
}
```

### 更新文档
```json
{
  "name": "es_update_document",
  "arguments": {
    "index": "products",
    "id": "iphone-15-pro",
    "document": {
      "price": 949.99,
      "in_stock": false
    }
  }
}
```

### 删除文档
```json
{
  "name": "es_delete_document",
  "arguments": {
    "index": "products",
    "id": "iphone-15-pro"
  }
}
```

## 4. 搜索查询

### 匹配所有文档
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "match_all": {}
      }
    },
    "size": 10
  }
}
```

### 文本搜索
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "match": {
          "name": "iPhone"
        }
      }
    },
    "size": 5
  }
}
```

### 精确匹配
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "term": {
          "category": "Electronics"
        }
      }
    }
  }
}
```

### 范围查询
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "range": {
          "price": {
            "gte": 100,
            "lte": 500
          }
        }
      }
    }
  }
}
```

### 布尔查询（AND）
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "bool": {
          "must": [
            { "match": { "category": "Electronics" } },
            { "range": { "price": { "lte": 1000 } } }
          ]
        }
      }
    }
  }
}
```

### 布尔查询（OR）
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "bool": {
          "should": [
            { "match": { "name": "iPhone" } },
            { "match": { "name": "Samsung" } }
          ]
        }
      }
    }
  }
}
```

### 排序
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "match_all": {}
      }
    },
    "size": 20,
    "body": {
      "sort": [
        { "price": { "order": "asc" } },
        { "created_at": { "order": "desc" } }
      ]
    }
  }
}
```

### 聚合查询
```json
{
  "name": "es_search",
  "arguments": {
    "index": "products",
    "query": {
      "query": {
        "match_all": {}
      }
    },
    "body": {
      "aggs": {
        "categories": {
          "terms": {
            "field": "category"
          }
        },
        "avg_price": {
          "avg": {
            "field": "price"
          }
        }
      }
    }
  }
}
```

## 5. 实际工作流示例

### 创建产品目录系统

1. **创建索引**
```json
{
  "name": "es_create_index",
  "arguments": {
    "index": "product_catalog",
    "mappings": {
      "properties": {
        "product_id": { "type": "keyword" },
        "name": { "type": "text", "analyzer": "standard" },
        "description": { "type": "text", "analyzer": "standard" },
        "price": { "type": "float" },
        "category": { "type": "keyword" },
        "brand": { "type": "keyword" },
        "tags": { "type": "keyword" },
        "rating": { "type": "float" },
        "in_stock": { "type": "boolean" },
        "created_at": { "type": "date" },
        "updated_at": { "type": "date" }
      }
    }
  }
}
```

2. **批量添加产品**
```json
{
  "name": "es_index_document",
  "arguments": {
    "index": "product_catalog",
    "id": "prod-001",
    "document": {
      "product_id": "P001",
      "name": "MacBook Pro 16-inch",
      "description": "Powerful laptop with M3 Pro chip",
      "price": 2499.99,
      "category": "Computers",
      "brand": "Apple",
      "tags": ["laptop", "apple", "professional"],
      "rating": 4.8,
      "in_stock": true,
      "created_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

3. **搜索产品**
```json
{
  "name": "es_search",
  "arguments": {
    "index": "product_catalog",
    "query": {
      "query": {
        "bool": {
          "must": [
            { "match": { "name": "laptop" } }
          ],
          "filter": [
            { "range": { "price": { "lte": 3000 } } },
            { "term": { "in_stock": true } }
          ]
        }
      }
    },
    "size": 10
  }
}
```

4. **获取热门类别统计**
```json
{
  "name": "es_search",
  "arguments": {
    "index": "product_catalog",
    "query": {
      "query": {
        "match_all": {}
      }
    },
    "body": {
      "aggs": {
        "top_categories": {
          "terms": {
            "field": "category",
            "size": 10
          },
          "aggs": {
            "avg_price": {
              "avg": {
                "field": "price"
              }
            },
            "avg_rating": {
              "avg": {
                "field": "rating"
              }
            }
          }
        }
      }
    }
  }
}
```

## 6. 配置选项

### 环境变量配置

```bash
# Elasticsearch 主机和端口
export ES_HOST="localhost:9200"

# 用户名/密码认证
export ES_USERNAME="elastic"
export ES_PASSWORD="your_password"

# 或者使用 API Key 认证
export ES_API_KEY="your_base64_encoded_api_key"
```

### 在 Claude Code 中配置

将以下配置添加到你的 MCP 服务器配置文件中：

**使用 npm 全局安装的命令（推荐）：**

```json
{
  "mcpServers": {
    "elasticsearch": {
      "command": "es-mcp-server",
      "env": {
        "ES_HOST": "localhost:9200"
      }
    }
  }
}
```

**开发模式（从源码运行）：**

```json
{
  "mcpServers": {
    "elasticsearch": {
      "command": "node",
      "args": ["<path-to-es-mcp-server>/index.js"],
      "env": {
        "ES_HOST": "localhost:9200"
      }
    }
  }
}
```

## 7. 错误处理

所有操作都会返回详细的错误信息，包括：

- 连接错误
- 认证错误
- 索引不存在错误
- 文档不存在错误
- 查询语法错误

示例错误响应：
```json
{
  "error": "index_not_found_exception",
  "details": {
    "error": {
      "type": "index_not_found_exception",
      "reason": "no such index [nonexistent_index]"
    }
  }
}
```

这个 Elasticsearch MCP 服务器为你在 Claude Code 中提供了完整的 Elasticsearch 管理和查询能力！