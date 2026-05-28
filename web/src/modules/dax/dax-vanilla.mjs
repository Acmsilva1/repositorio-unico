export function mountDaxApp(container, options = {}) {
  if (!container) return () => {};

  const API_URL = options.apiUrl || '/api';
  const onBack = options.onBack;

  const state = {
    isLoading: true,
    measuresData: [],
    metadata: { total_measures: 0, last_updated: '-' },
    sqlQueriesById: {},
    daxSqlLinksByMeasure: {},
    daxSqlHighlightsByKey: {},
    searchTerm: '',
    selectedProject: 'Todos',
    selectedTable: 'Todas',
    activeMeasure: null,
    copied: false,
    showSqlModal: false,
    error: null
  };

  const app = container;

  function escapeHtml(value) {
    return String(value ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function setState(patch) {
    Object.assign(state, patch);
    render();
  }

  function getProjects() {
    const list = state.measuresData.map((m) => m.project || 'Global');
    return ['Todos', ...Array.from(new Set(list))];
  }

  function getTables() {
    const filteredByProject = state.measuresData.filter(
      (m) => state.selectedProject === 'Todos' || (m.project || 'Global') === state.selectedProject
    );
    const list = filteredByProject.map((m) => m.table);
    return ['Todas', ...Array.from(new Set(list))];
  }

  function getFilteredMeasures() {
    return state.measuresData.filter((m) => {
      const term = state.searchTerm.toLowerCase();
      const matchesSearch =
        (m.name || '').toLowerCase().includes(term) || (m.dax || '').toLowerCase().includes(term);
      const matchesProject = state.selectedProject === 'Todos' || (m.project || 'Global') === state.selectedProject;
      const matchesTable = state.selectedTable === 'Todas' || m.table === state.selectedTable;
      return matchesSearch && matchesProject && matchesTable;
    });
  }

  function copyText(text) {
    navigator.clipboard.writeText(text).then(() => {
      setState({ copied: true });
      window.setTimeout(() => setState({ copied: false }), 1500);
    });
  }

  function renderSqlBlock(sql, highlight) {
    const lines = String(sql.query || '').split(/\r?\n/);
    const ranges = highlight?.line_ranges || [];

    return `
      <article class="sql-card">
        <div class="sql-card__header">
          <div>
            <div class="sql-card__id">${escapeHtml(sql.id)} - ${escapeHtml(sql.titulo)}</div>
          </div>
          <div class="sql-card__file">${escapeHtml(sql.arquivo)}</div>
        </div>
        <div class="sql-code">
          ${lines
            .map((line, index) => {
              const lineNumber = index + 1;
              const isHighlighted = ranges.some((range) => lineNumber >= range[0] && lineNumber <= range[1]);
              return `
                <div class="sql-line ${isHighlighted ? 'sql-line--highlight' : ''}">
                  <span class="sql-line__number">${lineNumber}</span>
                  <span class="sql-line__code">${escapeHtml(line || ' ')}</span>
                </div>
              `;
            })
            .join('')}
        </div>
      </article>
    `;
  }

  function renderLoading() {
    return `
      <div class="loading-shell">
        <div class="loading-card">
          <div class="loading-spinner"></div>
          <div class="loading-text">Carregando biblioteca DAX...</div>
        </div>
      </div>
    `;
  }

  function renderSidebar() {
    const filteredMeasures = getFilteredMeasures();

    return `
      <aside class="sidebar">
        <div class="sidebar__top">
          <div class="sidebar__title-row">
            <h1 class="sidebar__title">Biblioteca DAX</h1>
            <span class="sidebar__badge">Total: ${state.metadata.total_measures}</span>
          </div>
          ${
            onBack
              ? `<button id="backToRepository" type="button" class="button button--ghost sidebar__back">← Repositório</button>`
              : ''
          }
          <div class="sidebar__meta">
            <span class="sidebar__pulse"></span>
            <span>Atualizado em: ${escapeHtml(state.metadata.last_updated)}</span>
          </div>

          <div class="filters">
            <input id="searchTerm" type="text" placeholder="Buscar medida ou codigo..." value="${escapeHtml(
              state.searchTerm
            )}" />
            <div class="filters__grid">
              <div>
                <label>Projeto</label>
                <select id="selectedProject">
                  ${getProjects()
                    .map(
                      (project) =>
                        `<option value="${escapeHtml(project)}" ${
                          project === state.selectedProject ? 'selected' : ''
                        }>${escapeHtml(project)}</option>`
                    )
                    .join('')}
                </select>
              </div>
              <div>
                <label>Tabela</label>
                <select id="selectedTable">
                  ${getTables()
                    .map(
                      (table) =>
                        `<option value="${escapeHtml(table)}" ${
                          table === state.selectedTable ? 'selected' : ''
                        }>${escapeHtml(table)}</option>`
                    )
                    .join('')}
                </select>
              </div>
            </div>
          </div>
        </div>

        <nav class="measure-list">
          ${
            state.isLoading
              ? `
                <div class="measure-list__loading">
                  <div class="loading-spinner loading-spinner--small"></div>
                  <div>Carregando...</div>
                </div>
              `
              : filteredMeasures
                  .map(
                    (measure) => `
                      <button class="measure-item ${state.activeMeasure?.id === measure.id ? 'measure-item--active' : ''}" data-id="${escapeHtml(
                      measure.id
                    )}">
                        <div class="measure-item__content">
                          <div class="measure-item__name">${escapeHtml(measure.name)}</div>
                          <div class="measure-item__meta">${escapeHtml(measure.project || 'Global')} ${
                      measure.table ? `- ${escapeHtml(measure.table)}` : ''
                    }</div>
                        </div>
                        <div class="measure-item__id">${escapeHtml(measure.id)}</div>
                      </button>
                    `
                  )
                  .join('')
          }
        </nav>
      </aside>
    `;
  }

  function renderMain() {
    if (!state.activeMeasure) {
      return `
        <main class="main">
          <div class="empty-state">
            <div class="empty-state__orb">D</div>
            <h2>Seja bem-vindo</h2>
            <p>Selecione uma medida na lateral para explorar os detalhes e o codigo DAX.</p>
          </div>
        </main>
      `;
    }

    const link = state.daxSqlLinksByMeasure[state.activeMeasure.id];
    const sqlIds = link?.sql_ids || [];
    const sqlList = sqlIds
      .map((sqlId) => {
        const sql = state.sqlQueriesById[sqlId];
        if (!sql) return '';
        const highlight = state.daxSqlHighlightsByKey[`${state.activeMeasure.id}::${sqlId}`];
        return renderSqlBlock(sql, highlight);
      })
      .join('');

    return `
      <main class="main">
        <header class="main__header">
          <div class="main__header-text">
            <h2>${escapeHtml(state.activeMeasure.name)}</h2>
            <p>${escapeHtml(state.activeMeasure.project || 'Global')} ${
      state.activeMeasure.table ? `- ${escapeHtml(state.activeMeasure.table)}` : ''
    }</p>
          </div>
          <div class="main__header-actions">
            <button id="showSql" class="button button--ghost">Ver SQL</button>
          </div>
        </header>

        <section class="main__content">
          <div class="detail-grid">
            <div class="panel">
              <div class="panel__label">DAX</div>
              <pre class="code-block">${escapeHtml(state.activeMeasure.dax || '')}</pre>
              <button id="copyDax" class="button">${state.copied ? 'Copiado' : 'Copiar DAX'}</button>
            </div>

            <div class="panel">
              <div class="panel__label">Detalhes</div>
              <div class="details">
                <div><span>Projeto:</span> ${escapeHtml(state.activeMeasure.project || 'Global')}</div>
                <div><span>Tabela:</span> ${escapeHtml(state.activeMeasure.table || '-')}</div>
                <div><span>ID:</span> ${escapeHtml(state.activeMeasure.id)}</div>
              </div>
            </div>
          </div>
        </section>

        ${
          state.showSqlModal && sqlIds.length
            ? `
              <div class="modal-backdrop">
                <div class="modal">
                  <div class="modal__header">
                    <div>
                      <div class="modal__title">Linhagem SQL</div>
                      <div class="modal__subtitle">${escapeHtml(state.activeMeasure.name)}</div>
                    </div>
                    <button id="closeSql" class="icon-button" aria-label="Fechar modal SQL">X</button>
                  </div>
                  <div class="modal__body">
                    ${sqlList}
                  </div>
                </div>
              </div>
            `
            : ''
        }
      </main>
    `;
  }

  function renderError() {
    return `
      <div class="loading-shell">
        <div class="loading-card loading-card--error">
          <div class="loading-text">${escapeHtml(state.error || 'Erro ao carregar dados')}</div>
          <button id="retry" class="button">Tentar novamente</button>
        </div>
      </div>
    `;
  }

  function render() {
    if (state.error) {
      app.innerHTML = renderError();
      const retry = document.getElementById('retry');
      if (retry) retry.addEventListener('click', fetchData);
      return;
    }

    if (state.isLoading && state.measuresData.length === 0) {
      app.innerHTML = renderLoading();
      return;
    }

    app.innerHTML = `
      <div class="layout">
        ${renderSidebar()}
        ${renderMain()}
      </div>
    `;

    const searchTerm = document.getElementById('searchTerm');
    if (searchTerm) {
      searchTerm.addEventListener('input', (event) => {
        setState({
          searchTerm: event.target.value,
          activeMeasure: null,
          showSqlModal: false
        });
      });
    }

    const selectedProject = document.getElementById('selectedProject');
    if (selectedProject) {
      selectedProject.addEventListener('change', (event) => {
        setState({
          selectedProject: event.target.value,
          selectedTable: 'Todas',
          activeMeasure: null,
          showSqlModal: false
        });
      });
    }

    const selectedTable = document.getElementById('selectedTable');
    if (selectedTable) {
      selectedTable.addEventListener('change', (event) => {
        setState({
          selectedTable: event.target.value,
          activeMeasure: null,
          showSqlModal: false
        });
      });
    }

    document.querySelectorAll('.measure-item').forEach((button) => {
      button.addEventListener('click', () => {
        const measure = state.measuresData.find((item) => item.id === button.dataset.id);
        if (measure) {
          setState({ activeMeasure: measure, showSqlModal: false });
        }
      });
    });

    const copyDax = document.getElementById('copyDax');
    if (copyDax && state.activeMeasure) {
      copyDax.addEventListener('click', () => copyText(state.activeMeasure.dax || ''));
    }

    const showSql = document.getElementById('showSql');
    if (showSql) {
      showSql.addEventListener('click', () => setState({ showSqlModal: true }));
    }

    const closeSql = document.getElementById('closeSql');
    if (closeSql) {
      closeSql.addEventListener('click', () => setState({ showSqlModal: false }));
    }

    const backToRepository = document.getElementById('backToRepository');
    if (backToRepository && onBack) {
      backToRepository.addEventListener('click', onBack);
    }
  }

  async function fetchData() {
    setState({ isLoading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/data`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const sqlById = Object.fromEntries(((data.sqlQueries?.queries) || []).map((q) => [q.id, q]));
      const linksByMeasure = Object.fromEntries(((data.daxSqlLinks?.links) || []).map((l) => [l.measure_id, l]));
      const highlightsByKey = Object.fromEntries(
        ((data.daxSqlHighlights?.highlights) || []).map((h) => [`${h.measure_id}::${h.sql_id}`, h])
      );

      setState({
        measuresData: data.measures || [],
        metadata: data.metadata || { total_measures: 0, last_updated: '-' },
        sqlQueriesById: sqlById,
        daxSqlLinksByMeasure: linksByMeasure,
        daxSqlHighlightsByKey: highlightsByKey,
        activeMeasure: null,
        showSqlModal: false,
        isLoading: false
      });
    } catch (error) {
      setState({
        error: error instanceof Error ? error.message : 'Erro ao carregar dados',
        isLoading: false
      });
    }
  }

  render();
  fetchData();

  return () => {
    container.innerHTML = '';
  };
}
