module Api
  class GameController < BaseController
    def show_config
      game_config = {
        player: {
          speed: 200,
          jump_velocity: -400,
          gravity: 800
        },
        ui: {
          font_size_mobile: 12,
          font_size_tablet: 16,
          font_size_desktop: 20,
          font_family: "Courier New, monospace"
        },
        game: {
          title: "Pipeline Plumber",
          subtitle: "Fix bugs, connect systems, one pipe at a time"
        }
      }

      render json: game_config
    end

    def levels
      levels = Level.includes(:career_milestone).ordered
      render json: levels.map { |level|
        {
          id: level.id,
          title: level.title,
          order: level.order,
          zone: level.zone,
          difficulty: level.difficulty,
          career_milestone: {
            id: level.career_milestone.id,
            title: level.career_milestone.title,
            company: level.career_milestone.company
          }
        }
      }
    end

    def level
      level = Level.includes(:career_milestone).find(params[:id])

      # Regenerate config from template if needed (for existing levels)
      if level.config_data.dig("platforms").nil?
        level.regenerate_config!
      end

      render json: {
        id: level.id,
        title: level.title,
        order: level.order,
        zone: level.zone,
        description: level.description,
        difficulty: level.difficulty,
        config: level.config_data,
        metadata: level.metadata,
        career_milestone: {
          id: level.career_milestone.id,
          title: level.career_milestone.title,
          company: level.career_milestone.company,
          description: level.career_milestone.description,
          start_date: level.career_milestone.start_date,
          end_date: level.career_milestone.end_date
        }
      }
    rescue ActiveRecord::RecordNotFound
      render_error("Level not found", :not_found)
    end
  end
end
