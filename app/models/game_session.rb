class GameSession < ApplicationRecord
  belongs_to :visitor
  has_many :analytics_events, dependent: :destroy

  validates :started_at, presence: true

  scope :completed, -> { where(completed: true) }
  scope :active, -> { where(ended_at: nil) }
  scope :with_shortcut, -> { where(shortcut_used: true) }
  scope :recent, -> { order(started_at: :desc) }

  before_save :calculate_duration, if: :ended_at_changed?

  def end_session!(stats = {})
    update(
      ended_at: Time.current,
      completed: stats[:completed] || false,
      levels_completed: stats[:levels_completed] || 0,
      collectibles_found: stats[:collectibles_found] || 0,
      deaths: stats[:deaths] || 0
    )
  end

  def session_state
    session_data.is_a?(Hash) ? session_data : {}
  end

  def active?
    ended_at.nil?
  end

  private

  def calculate_duration
    self.duration_seconds = (ended_at - started_at).to_i if ended_at && started_at
  end
end
