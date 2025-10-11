class Level < ApplicationRecord
  belongs_to :career_milestone
  has_many :analytics_events, dependent: :destroy

  validates :title, presence: true
  validates :order, presence: true, uniqueness: true
  validates :zone, presence: true
  validates :difficulty, presence: true, inclusion: { in: 1..5 }

  scope :ordered, -> { order(:order) }
  scope :by_zone, ->(zone) { where(zone: zone) }
  scope :by_difficulty, ->(diff) { where(difficulty: diff) }

  def config_data
    config || {}
  end

  def enemies
    config_data["enemies"] || []
  end

  def collectibles
    config_data["collectibles"] || []
  end

  def spawn_point
    config_data["spawn_point"] || { "x" => 100, "y" => 300 }
  end
end
