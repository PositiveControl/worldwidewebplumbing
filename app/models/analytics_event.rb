class AnalyticsEvent < ApplicationRecord
  belongs_to :game_session
  belongs_to :level, optional: true

  validates :event_type, presence: true
  validates :occurred_at, presence: true

  # Event type constants
  EVENT_TYPES = {
    game_started: "game_started",
    level_started: "level_started",
    level_completed: "level_completed",
    game_completed: "game_completed",
    collectible_found: "collectible_found",
    puzzle_solved: "puzzle_solved",
    boss_defeated: "boss_defeated",
    player_death: "player_death",
    level_restart: "level_restart",
    pause_opened: "pause_opened",
    resume_viewed: "resume_viewed",
    shortcut_used: "shortcut_used",
    easter_egg_found: "easter_egg_found",
    secret_area_discovered: "secret_area_discovered"
  }.freeze

  validates :event_type, inclusion: { in: EVENT_TYPES.values }

  scope :for_level, ->(level_id) { where(level_id: level_id) }
  scope :today, -> { where("occurred_at >= ?", Time.current.beginning_of_day) }
  scope :by_type, ->(type) { where(event_type: type) }

  def metadata_hash
    metadata.is_a?(Hash) ? metadata : {}
  end
end
