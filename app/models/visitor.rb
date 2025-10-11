class Visitor < ApplicationRecord
  has_many :game_sessions, dependent: :destroy
  has_many :analytics_events, through: :game_sessions

  validates :visitor_uuid, presence: true, uniqueness: true
  validates :first_visit, presence: true
  validates :last_visit, presence: true

  scope :unique_today, -> { where("first_visit >= ?", Time.current.beginning_of_day) }
  scope :returning, -> { where("visit_count > 1") }
  scope :from_country, ->(country) { where("location_data->>'country' = ?", country) if connection.adapter_name == "PostgreSQL" }

  before_validation :set_visitor_uuid, on: :create
  before_validation :set_first_visit, on: :create

  def increment_visit_count!
    update(visit_count: visit_count + 1, last_visit: Time.current)
  end

  def location_country
    location_data.is_a?(Hash) ? location_data["country"] : nil
  end

  private

  def set_visitor_uuid
    self.visitor_uuid ||= SecureRandom.uuid
  end

  def set_first_visit
    self.first_visit ||= Time.current
    self.last_visit ||= Time.current
  end
end
