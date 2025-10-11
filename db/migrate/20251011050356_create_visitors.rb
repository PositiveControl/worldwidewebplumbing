class CreateVisitors < ActiveRecord::Migration[8.0]
  def change
    create_table :visitors do |t|
      t.string :visitor_uuid, null: false
      t.datetime :first_visit, null: false
      t.datetime :last_visit, null: false
      t.integer :visit_count, default: 1
      t.json :location_data, default: {}
      t.text :user_agent
      t.string :referrer
      t.string :initial_device_type

      t.timestamps
    end
    add_index :visitors, :visitor_uuid, unique: true
    add_index :visitors, :first_visit
  end
end
