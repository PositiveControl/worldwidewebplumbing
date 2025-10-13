# Level Template Manager
#
# Provides consistent level templates with progressive difficulty scaling.
# Ensures smooth transitions and balanced gameplay.
#
# Features:
# - Difficulty-based scaling for all level parameters
# - Consistent platform layouts per zone type
# - Progressive enemy introduction
# - Balanced collectible placement
# - Smooth difficulty curves
class LevelTemplateManager
  # Zone-based visual themes and mechanics
  ZONE_THEMES = {
    frontend: {
      color: "#00FFFF",
      platform_density: :medium,
      visual_style: "modern",
      description: "Client-side challenges"
    },
    backend: {
      color: "#FF9900",
      platform_density: :high,
      visual_style: "industrial",
      description: "Server-side logic"
    },
    cloud: {
      color: "#9966FF",
      platform_density: :low,
      visual_style: "elevated",
      description: "Infrastructure and scaling"
    },
    fullstack: {
      color: "#00FF00",
      platform_density: :mixed,
      visual_style: "complex",
      description: "End-to-end systems"
    }
  }.freeze

  # Progressive difficulty scaling
  DIFFICULTY_CURVES = {
    platforms: {
      1 => { count: 6, gap_min: 80, gap_max: 150 },
      2 => { count: 8, gap_min: 100, gap_max: 180 },
      3 => { count: 10, gap_min: 120, gap_max: 200 },
      4 => { count: 12, gap_min: 140, gap_max: 220 },
      5 => { count: 14, gap_min: 160, gap_max: 250 }
    },
    enemies: {
      1 => { count: 2, types: ["bug_merge_conflict"] },
      2 => { count: 3, types: ["bug_merge_conflict", "tech_debt"] },
      3 => { count: 4, types: ["bug_merge_conflict", "tech_debt", "memory_leak"] },
      4 => { count: 5, types: ["tech_debt", "memory_leak", "broken_build"] },
      5 => { count: 6, types: ["production_fire", "memory_leak", "tech_debt", "broken_build"] }
    },
    collectibles: {
      1 => { count: 3, spread: :wide },
      2 => { count: 3, spread: :medium },
      3 => { count: 2, spread: :tight },
      4 => { count: 3, spread: :mixed },
      5 => { count: 0, spread: :none } # Boss level
    }
  }.freeze

  # Collectible pools by level (ensures variety)
  COLLECTIBLE_POOLS = {
    1 => ["Ruby", "JavaScript", "Git"],
    2 => ["Rails", "Testing", "PostgreSQL"],
    3 => ["React", "PostgreSQL", "Git"],
    4 => ["Docker", "Redis"],
    5 => [] # Boss level - no collectibles
  }.freeze

  class << self
    # Generate complete level configuration
    def generate_config(level_number, zone:, difficulty:)
      {
        platforms: generate_platforms(difficulty, zone),
        enemies: generate_enemies(difficulty),
        collectibles: generate_collectibles(level_number),
        spawn_point: generate_spawn_point,
        theme: ZONE_THEMES[zone.to_sym],
        transitions: generate_transitions(level_number)
      }
    end

    # Platform generation with zone-specific density
    def generate_platforms(difficulty, zone)
      curve = DIFFICULTY_CURVES[:platforms][difficulty]
      theme = ZONE_THEMES[zone.to_sym]

      {
        count: adjust_for_zone(curve[:count], theme[:platform_density]),
        gap_min: curve[:gap_min],
        gap_max: curve[:gap_max],
        density: theme[:platform_density],
        style: theme[:visual_style]
      }
    end

    # Enemy generation with progressive introduction
    def generate_enemies(difficulty)
      curve = DIFFICULTY_CURVES[:enemies][difficulty]
      enemy_types = curve[:types]

      # Distribute enemies across types
      enemies = []
      curve[:count].times do |i|
        enemy_type = enemy_types[i % enemy_types.length]
        enemies << enemy_type
      end

      {
        count: curve[:count],
        types: enemies,
        spawn_strategy: difficulty <= 2 ? "static" : "patrol"
      }
    end

    # Collectible generation ensuring variety
    def generate_collectibles(level_number)
      curve = DIFFICULTY_CURVES[:collectibles][level_number]
      pool = COLLECTIBLE_POOLS[level_number] || []

      {
        count: curve[:count],
        types: pool.take(curve[:count]),
        spread: curve[:spread]
      }
    end

    # Consistent spawn point (left side, elevated)
    def generate_spawn_point
      { x: 100, y: 300 }
    end

    # Transition effects between levels
    def generate_transitions(level_number)
      {
        intro: level_number == 1 ? "fade_in" : "slide_in",
        outro: "slide_out",
        duration: 800,
        show_milestone: level_number % 2 == 0, # Show milestone every 2 levels
        color_shift: level_number > 1
      }
    end

    # Get level metadata for UI
    def get_level_meta(level_number, zone:, difficulty:)
      {
        number: level_number,
        zone: zone,
        difficulty: difficulty,
        theme: ZONE_THEMES[zone.to_sym],
        recommended_skills: get_recommended_skills(level_number),
        estimated_duration: estimate_duration(difficulty)
      }
    end

    private

    def adjust_for_zone(base_count, density)
      case density
      when :low
        (base_count * 0.7).to_i
      when :medium
        base_count
      when :high
        (base_count * 1.3).to_i
      when :mixed
        base_count + rand(-2..2) # Variance for fullstack
      else
        base_count
      end
    end

    def get_recommended_skills(level_number)
      COLLECTIBLE_POOLS[level_number] || []
    end

    def estimate_duration(difficulty)
      case difficulty
      when 1 then "2-3 minutes"
      when 2 then "3-4 minutes"
      when 3 then "4-5 minutes"
      when 4 then "5-7 minutes"
      when 5 then "7-10 minutes"
      else "Unknown"
      end
    end
  end
end
