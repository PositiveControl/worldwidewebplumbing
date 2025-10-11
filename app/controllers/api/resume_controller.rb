module Api
  class ResumeController < BaseController
    def about
      # This would come from a settings table or ENV in real implementation
      render_success({
        name: "Your Name",
        title: "Full-Stack Developer",
        bio: "Experienced developer passionate about building scalable web applications and interactive experiences.",
        location: "Your City, ST",
        email: "your.email@example.com",
        github: "https://github.com/yourusername",
        linkedin: "https://linkedin.com/in/yourusername",
        website: "https://yourwebsite.com"
      })
    end

    def experience
      milestones = CareerMilestone.includes(:levels).ordered
      render json: milestones.map { |milestone|
        {
          id: milestone.id,
          title: milestone.title,
          company: milestone.company,
          start_date: milestone.start_date,
          end_date: milestone.end_date,
          current: milestone.current?,
          duration_years: milestone.duration_years,
          description: milestone.description,
          zone_type: milestone.zone_type,
          levels: milestone.levels.map { |level| { id: level.id, title: level.title } }
        }
      }
    end

    def skills
      skills = Skill.order(:category, proficiency: :desc)
      grouped = skills.group_by(&:category)

      render json: grouped.map { |category, category_skills|
        {
          category: category,
          skills: category_skills.map { |skill|
            {
              id: skill.id,
              name: skill.name,
              proficiency: skill.proficiency,
              proficiency_label: skill.proficiency_label,
              icon_name: skill.icon_name,
              description: skill.description
            }
          }
        }
      }
    end

    def projects
      projects = Project.includes(:level).recent
      render json: projects.map { |project|
        {
          id: project.id,
          title: project.title,
          description: project.description,
          technologies: project.tech_stack,
          url: project.url,
          image_url: project.image_url,
          start_date: project.start_date,
          end_date: project.end_date,
          duration_months: project.duration_months,
          boss_battle: project.boss_battle,
          level: project.level ? { id: project.level.id, title: project.level.title } : nil
        }
      }
    end
  end
end
