class CreateAnalyticsEvents < ActiveRecord::Migration[8.0]
  def change
    create_table :analytics_events do |t|
      t.references :game_session, null: false, foreign_key: true
      t.references :level, foreign_key: true
      t.string :event_type, null: false
      t.datetime :occurred_at, null: false
      t.json :metadata, default: {}

      t.timestamps
    end

    add_index :analytics_events, [:game_session_id, :event_type]
    add_index :analytics_events, [:level_id, :event_type]
    add_index :analytics_events, :occurred_at
  end
end
