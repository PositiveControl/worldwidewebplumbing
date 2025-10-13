# Explicitly load LevelTemplateManager
require Rails.root.join('app', 'services', 'level_template_manager')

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

  # Generate config using template manager (called before save)
  before_validation :ensure_config_from_template, on: :create

  def config_data
    config || {}
  end

  # Legacy accessors (for backward compatibility)
  def enemies
    config_data["enemies"] || []
  end

  def collectibles
    config_data["collectibles"] || []
  end

  def spawn_point
    config_data["spawn_point"] || { "x" => 100, "y" => 300 }
  end

  # Template-based accessors
  def platform_config
    config_data.dig("platforms") || {}
  end

  def enemy_config
    config_data.dig("enemies") || {}
  end

  def collectible_config
    config_data.dig("collectibles") || {}
  end

  def theme_config
    config_data.dig("theme") || {}
  end

  def transition_config
    config_data.dig("transitions") || {}
  end

  # Get level metadata
  def metadata
    ::LevelTemplateManager.get_level_meta(order, zone: zone, difficulty: difficulty)
  end

  # Regenerate config from template (useful for updates)
  def regenerate_config!
    self.config = ::LevelTemplateManager.generate_config(
      order,
      zone: zone,
      difficulty: difficulty
    )
    save!
  end

  private

  def ensure_config_from_template
    # Only generate if config is empty or nil
    if config.blank?
      self.config = ::LevelTemplateManager.generate_config(
        order,
        zone: zone,
        difficulty: difficulty
      )
    end
  end
end
