# LLM Prompt: Create API Endpoint

## Purpose
Use this template when you need to add a new REST API endpoint to Pipeline Plumber.

---

## Prompt Template

```markdown
# Task: Create New API Endpoint

## Project Context
- **Project**: Pipeline Plumber - Rails 8 API Backend
- **API Style**: RESTful JSON API
- **Documentation**: `docs/architecture/technical-overview.md`
- **Existing APIs**: Check `app/controllers/api/` for patterns

## Endpoint Specifications

### Basic Information
- **HTTP Method**: [GET/POST/PATCH/PUT/DELETE]
- **Path**: [e.g., /api/game/achievements]
- **Controller**: [e.g., Api::AchievementsController]
- **Action**: [e.g., index, show, create, update]

### Purpose
[What does this endpoint do?]

Example: "Retrieve all achievements earned by current player"

### Request Format

**URL Parameters**:
- [param_name]: [type] - [description]

Example:
- session_id: integer - Current game session ID

**Query Parameters** (optional):
- [param_name]: [type] - [description]

Example:
- filter: string - Filter by achievement type

**Request Body** (for POST/PATCH):
```json
{
  "field_name": "type",
  "another_field": "type"
}
```

### Response Format

**Success Response (200/201)**:
```json
{
  "data": {
    "id": 1,
    "type": "achievement",
    "attributes": {
      "name": "string",
      "description": "string"
    }
  }
}
```

**Error Response (400/404/422)**:
```json
{
  "error": "Error message",
  "details": {}
}
```

## Data Access

**Models Involved**:
- [Model1]
- [Model2]

**Associations to Include**:
- [e.g., include related career_milestone]

**Scopes/Filters**:
- [e.g., only completed achievements]

## Security & Validation

**Authentication**:
- [ ] Public endpoint (no auth)
- [ ] Requires session cookie
- [ ] Requires API key
- [ ] Other: ____________

**Validation Rules**:
- [e.g., session_id must be present]
- [e.g., achievement_type must be valid enum]

**Rate Limiting**:
- [ ] Standard rate limit
- [ ] Custom limit: [requests per time period]

## Tasks

Please help me:

1. **Create/Update Route**
   - Add route to `config/routes.rb`
   - Follow RESTful conventions

2. **Create Controller**
   - Generate controller if new: `rails g controller api/achievements`
   - Implement action method
   - Handle errors gracefully
   - Return proper status codes

3. **Implement Business Logic**
   - Query database efficiently
   - Eager load associations (avoid N+1)
   - Format response data

4. **Add Serialization** (optional)
   - Use ActiveModel::Serializers or Blueprinter
   - Define attribute/relationship serialization

5. **Write Tests**
   - Request spec in `spec/requests/api/`
   - Test success cases
   - Test error cases (404, 422, etc.)
   - Test edge cases

6. **Update Documentation**
   - Add endpoint to `docs/architecture/technical-overview.md`
   - Document request/response format
   - Provide curl examples

## Performance Considerations

- [ ] Optimize database queries (use `includes`, `joins`)
- [ ] Add pagination for large result sets
- [ ] Cache responses (if applicable)
- [ ] Add database indexes (if needed)

## Deliverables

1. Route definition
2. Controller file with action
3. Serializer (if applicable)
4. Request spec with full coverage
5. Documentation update

## Reference Examples

**Existing Endpoints**:
- `app/controllers/api/game_controller.rb` - Game data endpoints
- `app/controllers/api/analytics_controller.rb` - Analytics endpoints
- Review tests: `spec/requests/api/`

**Code Patterns**:
```ruby
# Standard API controller pattern
class Api::ExampleController < ApplicationController
  def index
    @records = Model.includes(:association).recent
    render json: @records
  rescue => e
    render json: { error: e.message }, status: :internal_server_error
  end
end
```

---

Ready to implement? Please create the endpoint based on specifications above.
```

---

## Example Usage

```markdown
# Task: Create New API Endpoint

## Endpoint Specifications

### Basic Information
- **HTTP Method**: GET
- **Path**: /api/game/achievements
- **Controller**: Api::AchievementsController
- **Action**: index

### Purpose
Retrieve all achievements available in the game, with indication of which
ones the current player has earned.

### Request Format

**Query Parameters**:
- session_id: integer (required) - Current game session ID
- earned: boolean (optional) - Filter to only earned achievements

### Response Format

**Success Response (200)**:
```json
{
  "achievements": [
    {
      "id": 1,
      "name": "Speedrun Champion",
      "description": "Complete game in under 10 minutes",
      "icon": "⚡",
      "earned": true,
      "earned_at": "2025-10-10T14:30:00Z"
    },
    {
      "id": 2,
      "name": "Collector",
      "description": "Find all collectibles",
      "icon": "🎯",
      "earned": false,
      "earned_at": null
    }
  ]
}
```

## Data Access

**Models Involved**:
- Achievement (new model, needs creation)
- GameSession
- PlayerAchievement (join table)

**Associations to Include**:
- game_session.player_achievements

## Security & Validation

**Authentication**:
- [x] Requires session cookie

**Validation Rules**:
- session_id must be a valid, active game session

## Tasks
[Continue with standard tasks...]
```

---

*Template Version: 1.0*
