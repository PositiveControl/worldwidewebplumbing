class CreateLevels < ActiveRecord::Migration[8.0]
  def change
    create_table :levels do |t|
      t.string :title, null: false
      t.integer :order, null: false
      t.string :zone, null: false
      t.text :description
      t.integer :difficulty, default: 1
      t.json :config, default: {}
      t.references :career_milestone, foreign_key: true

      t.timestamps
    end

    add_index :levels, :order, unique: true
  end
end
