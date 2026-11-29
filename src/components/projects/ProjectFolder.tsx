import { forwardRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import type { FolderLayout } from './folderLayout'
import type { Project } from './projectsConfig'

interface ProjectFolderProps {
  project: Project
  isActive: boolean
  layout: FolderLayout
  onSelect: (id: string) => void
}

function getProjectDomain(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
  }
}

function PreviewFallback({ project }: { project: Project }) {
  return (
    <span
      className="project-preview__fallback"
      role="img"
      aria-label={`${project.title} preview placeholder`}
    >
      <span className="project-preview__fallback-body">
        <span className="project-preview__fallback-mark" aria-hidden="true">
          {project.title.slice(0, 1)}
        </span>
        <span className="project-preview__fallback-title">{project.title}</span>
        <span className="project-preview__fallback-hint">
          PREVIEW COMING SOON
        </span>
        <span className="project-preview__fallback-path">
          public/projects/{project.id}.png
        </span>
      </span>
    </span>
  )
}

export const ProjectFolder = forwardRef<HTMLElement, ProjectFolderProps>(
  function ProjectFolder({ project, isActive, layout, onSelect }, ref) {
    const [previewFailed, setPreviewFailed] = useState(false)
    const [previewLoaded, setPreviewLoaded] = useState(false)

    const previewDomain = getProjectDomain(project.url)
    const headingStyle: CSSProperties = {
      fontFamily: project.heading.fontFamily,
      fontWeight: project.heading.fontWeight,
      letterSpacing: project.heading.letterSpacing,
      ...(project.heading.fontSize
        ? { fontSize: project.heading.fontSize }
        : {}),
      ...(project.heading.lineHeight
        ? { lineHeight: project.heading.lineHeight }
        : {}),
      ...(project.heading.textTransform
        ? { textTransform: project.heading.textTransform }
        : {}),
    }

    const { col, cols, rowDepth, rowItemCount, totalRows } = layout

    // A tab flush with the left edge squares off the body's top-left corner.
    // In a multi-row grid, the final tab of a row reaches the body's right
    // edge, so that corner squares off too.
    const bodyRadiusTopLeft = col === 0 ? '0px' : '12px'
    const bodyRadiusTopRight =
      totalRows > 1 && col === rowItemCount - 1 ? '0px' : '12px'

    const folderStyle = {
      '--folder-bg': project.theme.bg,
      '--folder-text': project.theme.text,
      '--folder-muted': project.theme.textMuted,
      '--folder-tab-bg': project.theme.tabBg,
      '--folder-tab-text': project.theme.tabText,
      '--folder-preview-border': project.theme.previewBorder,
      '--cols': cols,
      '--col': col,
      '--row-item-count': rowItemCount,
      '--row-depth': rowDepth,
      '--total-rows': totalRows,
      '--body-radius-tl': bodyRadiusTopLeft,
      '--body-radius-tr': bodyRadiusTopRight,
    } as CSSProperties

    const handleFolderClick = () => {
      if (!isActive) {
        onSelect(project.id)
      }
    }

    const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
      event.stopPropagation()

      if (!isActive) {
        event.preventDefault()
        onSelect(project.id)
      }
    }

    return (
      <article
        className={`project-folder${isActive ? ' is-active' : ''}`}
        ref={ref}
        style={folderStyle}
        data-project-id={project.id}
        data-active={isActive ? 'true' : 'false'}
        data-row-depth={rowDepth}
        data-total-rows={totalRows}
        onClick={handleFolderClick}
      >
        <div className="project-folder__inner">
          <button
            type="button"
            className="folder-tab"
            aria-pressed={isActive}
            aria-controls={`project-panel-${project.id}`}
            aria-label={
              isActive
                ? `${project.title} project is in front`
                : `Bring ${project.title} project to the front`
            }
          >
            <span className="folder-tab__label folder-tab__label--full">
              {project.tabLabelDesktop}
            </span>
            <span className="folder-tab__label folder-tab__label--compact">
              {project.tabLabelCompact}
            </span>
          </button>

          <div
            className="folder-body"
            id={`project-panel-${project.id}`}
            aria-labelledby={`project-title-${project.id}`}
          >
            <div className="folder-copy">
              <p className="folder-status">
                <span
                  className="folder-status__dot"
                  style={{ backgroundColor: project.statusColor }}
                  aria-hidden="true"
                />
                <span>{project.status}</span>
              </p>

              <h3
                className="folder-title"
                id={`project-title-${project.id}`}
                style={headingStyle}
              >
                {project.title}
              </h3>

              <p className="folder-description">{project.description}</p>

              <a
                className="folder-link"
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isActive ? 0 : -1}
                onClick={handleLinkClick}
              >
                <span>VIEW PROJECT</span>
                <span className="folder-link__arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </div>

            <a
              className="project-preview"
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={isActive ? 0 : -1}
              aria-label={`Open ${project.title} in a new tab`}
              onClick={handleLinkClick}
            >
              <div className="macos-window">
                <div className="macos-window__bar" aria-hidden="true">
                  <span className="macos-window__dots">
                    <span className="macos-window__dot macos-window__dot--close" />
                    <span className="macos-window__dot macos-window__dot--minimize" />
                    <span className="macos-window__dot macos-window__dot--zoom" />
                  </span>
                  <span className="macos-window__address">
                    {previewDomain}
                  </span>
                </div>

                <div className="macos-window__screen">
                  {previewFailed ? (
                    <PreviewFallback project={project} />
                  ) : (
                    <img
                      className={`project-preview__image${
                        previewLoaded ? ' is-loaded' : ''
                      }`}
                      src={project.previewSrc}
                      alt={`${project.title} preview`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      onLoad={() => setPreviewLoaded(true)}
                      onError={() => setPreviewFailed(true)}
                    />
                  )}
                </div>
              </div>
            </a>
          </div>
        </div>
      </article>
    )
  },
)

export default ProjectFolder
