class CreateGameConfigs < ActiveRecord::Migration[8.0]
  def change
    create_table :game_configs do |t|
      t.string :key, null: false
      t.json :value, default: {}
      t.string :category

      t.timestamps
    end

    add_index :game_configs, :key, unique: true
    add_index :game_configs, :category
  end
end
