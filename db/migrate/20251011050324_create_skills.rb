class CreateSkills < ActiveRecord::Migration[8.0]
  def change
    create_table :skills do |t|
      t.string :name
      t.string :category
      t.integer :proficiency
      t.string :icon_name
      t.integer :unlock_level
      t.text :description

      t.timestamps
    end
  end
end
