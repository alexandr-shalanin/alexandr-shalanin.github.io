import { forwardRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import type { Project } from './projectsConfig'

interface ProjectFolderProps {
  project: Project
  isActive: boolean
  onSelect: (id: string) => void
}

function getProjectDomain(url: string): string {
  try {
    return new URL(url).host
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/\/.*$/, '')
  }
}

function isZeroOffset(offset: string): boolean {
  return /^0(?:[a-z%]+)?$/i.test(offset.trim())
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
  function ProjectFolder({ project, isActive, onSelect }, ref) {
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

    // A tab sitting at the very left edge leaves the body's top-left corner
    // square; every inset tab needs that corner rounded instead.
    const hasTabOffset =
      !isZeroOffset(project.tabOffsetDesktop) ||
      !isZeroOffset(project.tabOffsetMobile)

    const themeStyle = {
      '--folder-bg': project.theme.bg,
      '--folder-text': project.theme.text,
      '--folder-muted': project.theme.textMuted,
      '--folder-tab-bg': project.theme.tabBg,
      '--folder-tab-text': project.theme.tabText,
      '--folder-preview-border': project.theme.previewBorder,
      '--tab-offset': project.tabOffsetDesktop,
      '--tab-offset-mobile': project.tabOffsetMobile,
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
        style={themeStyle}
        data-project-id={project.id}
        data-active={isActive ? 'true' : 'false'}
        data-offset-tab={hasTabOffset ? 'true' : 'false'}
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
              {project.tabLabel}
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
