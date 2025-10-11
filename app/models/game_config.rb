class GameConfig < ApplicationRecord
  validates :key, presence: true, uniqueness: true

  scope :by_category, ->(cat) { where(category: cat) }

  def value_data
    value.is_a?(Hash) ? value : {}
  end

  def self.get(key_name)
    find_by(key: key_name)&.value_data
  end

  def self.set(key_name, value_data, category: nil)
    config = find_or_initialize_by(key: key_name)
    config.value = value_data
    config.category = category if category
    config.save
    config
  end
end
