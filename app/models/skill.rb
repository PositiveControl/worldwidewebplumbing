class Skill < ApplicationRecord
  validates :name, presence: true, uniqueness: true
  validates :category, presence: true, inclusion: { in: %w[language framework tool practice infrastructure] }
  validates :proficiency, presence: true, inclusion: { in: 1..5 }

  scope :by_category, ->(cat) { where(category: cat) }
  scope :proficient, -> { where("proficiency >= ?", 4) }
  scope :unlocked_by_level, ->(level_num) { where("unlock_level <= ?", level_num) }

  def proficiency_label
    case proficiency
    when 1 then "Beginner"
    when 2 then "Novice"
    when 3 then "Intermediate"
    when 4 then "Advanced"
    when 5 then "Expert"
    end
  end
end
