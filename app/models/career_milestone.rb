class CareerMilestone < ApplicationRecord
  has_many :levels, dependent: :destroy

  validates :title, presence: true
  validates :company, presence: true
  validates :start_date, presence: true
  validates :level_order, presence: true, uniqueness: true
  validates :zone_type, presence: true, inclusion: { in: %w[frontend backend cloud data security fullstack] }

  scope :ordered, -> { order(:level_order) }
  scope :current, -> { where(end_date: nil) }
  scope :by_zone, ->(zone) { where(zone_type: zone) }

  def duration_years
    end_date_or_now = end_date || Date.today
    ((end_date_or_now - start_date) / 365.0).round(1)
  end

  def current?
    end_date.nil?
  end
end
