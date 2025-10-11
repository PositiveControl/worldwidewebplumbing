class Project < ApplicationRecord
  belongs_to :level, optional: true

  validates :title, presence: true
  validates :description, presence: true

  scope :boss_battles, -> { where(boss_battle: true) }
  scope :recent, -> { order(start_date: :desc) }

  def tech_stack
    if technologies.is_a?(String)
      technologies.split(",").map(&:strip)
    elsif technologies.is_a?(Array)
      technologies
    else
      []
    end
  end

  def duration_months
    return nil unless start_date && end_date
    ((end_date - start_date) / 30.0).round(1)
  end
end
