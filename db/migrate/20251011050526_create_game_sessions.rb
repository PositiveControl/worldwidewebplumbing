class CreateGameSessions < ActiveRecord::Migration[8.0]
  def change
    create_table :game_sessions do |t|
      t.references :visitor, null: false, foreign_key: true
      t.datetime :started_at, null: false
      t.datetime :ended_at
      t.integer :duration_seconds, default: 0
      t.boolean :completed, default: false
      t.integer :levels_completed, default: 0
      t.integer :collectibles_found, default: 0
      t.integer :deaths, default: 0
      t.boolean :shortcut_used, default: false
      t.string :device_type
      t.json :session_data, default: {}

      t.timestamps
    end

    add_index :game_sessions, [:visitor_id, :started_at]
    add_index :game_sessions, :completed
  end
end
