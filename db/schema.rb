# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.0].define(version: 2025_10_11_050546) do
  create_table "analytics_events", force: :cascade do |t|
    t.integer "game_session_id", null: false
    t.integer "level_id"
    t.string "event_type", null: false
    t.datetime "occurred_at", null: false
    t.json "metadata", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["game_session_id", "event_type"], name: "index_analytics_events_on_game_session_id_and_event_type"
    t.index ["game_session_id"], name: "index_analytics_events_on_game_session_id"
    t.index ["level_id", "event_type"], name: "index_analytics_events_on_level_id_and_event_type"
    t.index ["level_id"], name: "index_analytics_events_on_level_id"
    t.index ["occurred_at"], name: "index_analytics_events_on_occurred_at"
  end

  create_table "career_milestones", force: :cascade do |t|
    t.string "title"
    t.string "company"
    t.date "start_date"
    t.date "end_date"
    t.text "description"
    t.integer "level_order"
    t.string "zone_type"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "game_configs", force: :cascade do |t|
    t.string "key", null: false
    t.json "value", default: {}
    t.string "category"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["category"], name: "index_game_configs_on_category"
    t.index ["key"], name: "index_game_configs_on_key", unique: true
  end

  create_table "game_sessions", force: :cascade do |t|
    t.integer "visitor_id", null: false
    t.datetime "started_at", null: false
    t.datetime "ended_at"
    t.integer "duration_seconds", default: 0
    t.boolean "completed", default: false
    t.integer "levels_completed", default: 0
    t.integer "collectibles_found", default: 0
    t.integer "deaths", default: 0
    t.boolean "shortcut_used", default: false
    t.string "device_type"
    t.json "session_data", default: {}
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["completed"], name: "index_game_sessions_on_completed"
    t.index ["visitor_id", "started_at"], name: "index_game_sessions_on_visitor_id_and_started_at"
    t.index ["visitor_id"], name: "index_game_sessions_on_visitor_id"
  end

  create_table "levels", force: :cascade do |t|
    t.string "title", null: false
    t.integer "order", null: false
    t.string "zone", null: false
    t.text "description"
    t.integer "difficulty", default: 1
    t.json "config", default: {}
    t.integer "career_milestone_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["career_milestone_id"], name: "index_levels_on_career_milestone_id"
    t.index ["order"], name: "index_levels_on_order", unique: true
  end

  create_table "projects", force: :cascade do |t|
    t.string "title"
    t.text "description"
    t.text "technologies"
    t.string "url"
    t.string "image_url"
    t.date "start_date"
    t.date "end_date"
    t.boolean "boss_battle"
    t.integer "level_id"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "skills", force: :cascade do |t|
    t.string "name"
    t.string "category"
    t.integer "proficiency"
    t.string "icon_name"
    t.integer "unlock_level"
    t.text "description"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
  end

  create_table "visitors", force: :cascade do |t|
    t.string "visitor_uuid", null: false
    t.datetime "first_visit", null: false
    t.datetime "last_visit", null: false
    t.integer "visit_count", default: 1
    t.json "location_data", default: {}
    t.text "user_agent"
    t.string "referrer"
    t.string "initial_device_type"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["first_visit"], name: "index_visitors_on_first_visit"
    t.index ["visitor_uuid"], name: "index_visitors_on_visitor_uuid", unique: true
  end

  add_foreign_key "analytics_events", "game_sessions"
  add_foreign_key "analytics_events", "levels"
  add_foreign_key "game_sessions", "visitors"
  add_foreign_key "levels", "career_milestones"
end
