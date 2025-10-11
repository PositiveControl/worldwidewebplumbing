class CreateProjects < ActiveRecord::Migration[8.0]
  def change
    create_table :projects do |t|
      t.string :title
      t.text :description
      t.text :technologies
      t.string :url
      t.string :image_url
      t.date :start_date
      t.date :end_date
      t.boolean :boss_battle
      t.integer :level_id

      t.timestamps
    end
  end
end
