# Level Template Loader
#
# Loads and parses level templates from YAML files.
# Each level template defines unique skills, enemies, narrative, and mechanics.
#
# Template Structure:
# - metadata: Basic level info (title, description, difficulty)
# - narrative: Story elements (intro, completion, hints)
# - collectibles: Unique skills/items with interactions
# - enemies: Unique enemy types with art and behaviors
# - platforms: Layout configuration
# - theme: Visual styling
# - special_mechanics: Level-specific gameplay features
#
class LevelTemplateLoader
  TEMPLATES_PATH = Rails.root.join('config', 'level_templates')

  class << self
    # Load template for a specific level number
    def load_template(level_number)
      template_file = find_template_file(level_number)
      return nil unless template_file

      parse_template(template_file)
    end

    # Get all available templates
    def all_templates
      template_files.map { |file| parse_template(file) }
    end

    # Generate game config from template
    def generate_config(level_number)
      template = load_template(level_number)
      return nil unless template

      {
        platforms: generate_platform_config(template),
        enemies: generate_enemy_config(template),
        collectibles: generate_collectible_config(template),
        boss: generate_boss_config(template),
        spawn_point: template.dig('spawn_point') || { x: 100, y: 300 },
        theme: template.dig('theme'),
        narrative: template.dig('narrative'),
        special_mechanics: template.dig('special_mechanics') || []
      }
    end

    # Get level metadata (for UI/transitions)
    def get_metadata(level_number)
      template = load_template(level_number)
      return nil unless template

      template['metadata']&.merge(
        narrative: template['narrative'],
        career_context: template['career_context']
      )
    end

    private

    def find_template_file(level_number)
      # Match files like "01_css_floats_hell.yml" for level 1
      pattern = sprintf("%02d_*.yml", level_number)
      Dir.glob(TEMPLATES_PATH.join(pattern)).first
    end

    def template_files
      Dir.glob(TEMPLATES_PATH.join('*.yml')).sort
    end

    def parse_template(file_path)
      YAML.load_file(file_path)
    rescue => e
      Rails.logger.error("Failed to parse template #{file_path}: #{e.message}")
      nil
    end

    # Platform count configuration - SINGLE SOURCE OF TRUTH
    DEFAULT_PLATFORM_COUNT = 4

    def generate_platform_config(template)
      platforms = template['platforms'] || {}

      {
        count: platforms['count'] || DEFAULT_PLATFORM_COUNT,
        gap_min: platforms['gap_range']&.first || 80,
        gap_max: platforms['gap_range']&.last || 150,
        layout: platforms['layout'] || 'progressive',
        style: platforms['style'] || 'basic',
        density: platforms['density'] || 'medium'
      }
    end

    def generate_enemy_config(template)
      enemies = template['enemies'] || []

      {
        count: enemies.sum { |e| e['count'] || 1 },
        types: enemies.flat_map { |e| Array.new(e['count'] || 1, e['type']) },
        definitions: enemies.map { |e|
          {
            type: e['type'],
            name: e['name'],
            description: e['description'],
            count: e['count'] || 1,
            behavior: e['behavior'] || 'static',
            spawn_strategy: e['spawn_strategy'] || 'ground',
            art: e['art'],
            stats: e['stats'],
            combat: e['combat']
          }
        }
      }
    end

    def generate_collectible_config(template)
      collectibles = template['collectibles'] || []

      {
        count: collectibles.length,
        types: collectibles.map { |c| c['name'] },
        definitions: collectibles.map { |c|
          {
            name: c['name'],
            type: c['type'],
            description: c['description'],
            icon: c['icon'],
            rarity: c['rarity'] || 'common',
            interaction: c['interaction']
          }
        }
      }
    end

    def generate_boss_config(template)
      boss = template['boss']
      return nil unless boss && boss['enabled']

      {
        enabled: true,
        type: boss['type'],
        name: boss['name'],
        description: boss['description'],
        art: boss['art'],
        stats: boss['stats'],
        combat: boss['combat'],
        spawn: boss['spawn'] || { x: 600, y: 200 },
        phases: boss['phases'] || []
      }
    end
  end
end
