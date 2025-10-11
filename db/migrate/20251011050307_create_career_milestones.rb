class CreateCareerMilestones < ActiveRecord::Migration[8.0]
  def change
    create_table :career_milestones do |t|
      t.string :title
      t.string :company
      t.date :start_date
      t.date :end_date
      t.text :description
      t.integer :level_order
      t.string :zone_type

      t.timestamps
    end
  end
end
