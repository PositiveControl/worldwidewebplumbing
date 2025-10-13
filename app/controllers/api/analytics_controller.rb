module Api
  class AnalyticsController < BaseController
    def create_session
      visitor = find_or_create_visitor
      game_session = visitor.game_sessions.create!(
        started_at: Time.current,
        device_type: params[:device_info]&.dig(:type) || "unknown"
      )

      # Get previous save data from most recent session WITH data
      previous_save_data = nil
      if visitor.visit_count > 1
        # Find the most recent session that has non-empty session_data
        previous_session = visitor.game_sessions
          .where.not(id: game_session.id)
          .where.not(session_data: [nil, {}])
          .order(started_at: :desc)
          .first

        if previous_session
          previous_save_data = previous_session.session_state
          Rails.logger.debug "🔍 Found previous session #{previous_session.id} with save data: #{previous_save_data.inspect}"
        else
          Rails.logger.debug "⚠️ No previous session with save data found for visitor #{visitor.visitor_uuid}"
        end
      else
        Rails.logger.debug "🆕 First visit for visitor #{visitor.visitor_uuid}"
      end

      render_success({
        session_id: game_session.id,
        visitor_uuid: visitor.visitor_uuid,
        returning_visitor: visitor.visit_count > 1,
        previous_save_data: previous_save_data
      }, :created)
    rescue => e
      render_error("Failed to create session: #{e.message}", :internal_server_error)
    end

    def show_session
      session = GameSession.find(params[:id])
      render json: {
        id: session.id,
        started_at: session.started_at,
        ended_at: session.ended_at,
        duration_seconds: session.duration_seconds,
        completed: session.completed,
        levels_completed: session.levels_completed,
        collectibles_found: session.collectibles_found,
        deaths: session.deaths,
        shortcut_used: session.shortcut_used,
        session_data: session.session_state
      }
    rescue ActiveRecord::RecordNotFound
      render_error("Session not found", :not_found)
    end

    def update_session
      session = GameSession.find(params[:id])
      session.update!(session_params)
      render_success({ success: true, session: { id: session.id, duration_seconds: session.duration_seconds } })
    rescue ActiveRecord::RecordNotFound
      render_error("Session not found", :not_found)
    rescue => e
      render_error("Failed to update session: #{e.message}")
    end

    def create_event
      event = AnalyticsEvent.create!(event_params)
      render_success({ success: true, event_id: event.id }, :created)
    rescue => e
      render_error("Failed to create event: #{e.message}")
    end

    def create_events_batch
      events_data = params[:events] || []
      events = events_data.map do |event_data|
        AnalyticsEvent.create!(
          game_session_id: event_data[:session_id],
          level_id: event_data[:level_id],
          event_type: event_data[:event_type],
          occurred_at: event_data[:occurred_at] || Time.current,
          metadata: event_data[:metadata] || {}
        )
      end

      render_success({ success: true, created_count: events.length }, :created)
    rescue => e
      render_error("Failed to create events: #{e.message}")
    end

    def list_saves
      visitor_uuid = cookies[:pipeline_plumber_visitor] || params[:visitor_uuid]

      unless visitor_uuid.present?
        return render_error("No visitor cookie found", :bad_request)
      end

      visitor = Visitor.find_by(visitor_uuid: visitor_uuid)
      unless visitor
        return render_error("Visitor not found", :not_found)
      end

      # Get all sessions with save data, ordered by most recent first
      saves = visitor.game_sessions
        .where.not(session_data: [nil, {}])
        .order(started_at: :desc)
        .limit(20) # Limit to last 20 saves
        .map do |session|
          {
            session_id: session.id,
            started_at: session.started_at,
            level: session.session_state["level"],
            seed: session.session_state["seed"],
            collectibles: session.session_state["collectibles"],
            total_collectibles: session.session_state["total_collectibles"],
            levels_completed: session.levels_completed,
            deaths: session.deaths
          }
        end

      render_success({ saves: saves })
    rescue => e
      render_error("Failed to list saves: #{e.message}")
    end

    private

    def find_or_create_visitor
      visitor_uuid = cookies[:pipeline_plumber_visitor] || params[:visitor_uuid]
      Rails.logger.debug "🍪 Cookie visitor_uuid: #{cookies[:pipeline_plumber_visitor].inspect}"
      Rails.logger.debug "📦 Params visitor_uuid: #{params[:visitor_uuid].inspect}"

      if visitor_uuid.present?
        visitor = Visitor.find_by(visitor_uuid: visitor_uuid)
        if visitor
          Rails.logger.debug "👤 Found existing visitor: #{visitor.visitor_uuid} (visit ##{visitor.visit_count + 1})"
          visitor.increment_visit_count!
          return visitor
        else
          Rails.logger.debug "⚠️ Visitor UUID provided but not found in database: #{visitor_uuid}"
        end
      end

      # Create new visitor
      visitor = Visitor.create!(
        first_visit: Time.current,
        last_visit: Time.current,
        location_data: extract_location_data,
        user_agent: request.user_agent,
        referrer: request.referrer,
        initial_device_type: params[:device_info]&.dig(:type) || "unknown"
      )

      Rails.logger.debug "🆕 Created new visitor: #{visitor.visitor_uuid}"

      # Set cookie for future visits (2 years)
      cookies[:pipeline_plumber_visitor] = {
        value: visitor.visitor_uuid,
        expires: 2.years.from_now,
        same_site: :lax
      }

      visitor
    end

    def extract_location_data
      # Placeholder - in production, use GeoIP or similar
      {
        ip_hash: Digest::SHA256.hexdigest(request.remote_ip || "unknown")
      }
    end

    def session_params
      params.permit(:ended_at, :completed, :levels_completed, :collectibles_found, :deaths, :shortcut_used, session_data: {})
    end

    def event_params
      params.permit(:session_id, :level_id, :event_type, :occurred_at, metadata: {}).tap do |p|
        p[:game_session_id] = p.delete(:session_id) if p[:session_id]
        p[:occurred_at] ||= Time.current
      end
    end
  end
end
