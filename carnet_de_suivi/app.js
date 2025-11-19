// Application principale du carnet de suivi
class CarnetDeSuivi {
    constructor() {
        this.currentView = 'dashboard';
        this.currentItemId = null;
        this.searchQuery = '';
        this.init();
    }

    // Initialisation de l'application
    init() {
        this.initEventListeners();
        this.loadSettings();
        this.updateDashboard();
        this.loadCategories();
        this.showView('dashboard');
    }

    // Initialisation des écouteurs d'événements
    initEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const view = e.currentTarget.dataset.view;
                this.showView(view);
            });
        });

        // Recherche
        const searchInput = document.getElementById('search-input');
        searchInput.addEventListener('input', (e) => {
            this.searchQuery = e.target.value;
            this.performSearch();
        });

        // Thème
        document.getElementById('theme-toggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Boutons d'ajout
        document.getElementById('add-task-btn').addEventListener('click', () => {
            this.openModal('task');
        });

        document.getElementById('add-project-btn').addEventListener('click', () => {
            this.openModal('project');
        });

        document.getElementById('add-goal-btn').addEventListener('click', () => {
            this.openModal('goal');
        });

        document.getElementById('add-note-btn').addEventListener('click', () => {
            this.openModal('note');
        });

        // Modales et formulaires
        this.initModalEvents();

        // Filtres
        this.initFilterEvents();

    }

    // Événements des modales
    initModalEvents() {
        // Fermeture des modales
        document.querySelectorAll('.modal-close, .modal-cancel').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.closeModal();
            });
        });

        // Fermeture en cliquant en dehors
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal();
                }
            });
        });

        // Soumission des formulaires
        document.getElementById('task-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveTask();
        });

        document.getElementById('project-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveProject();
        });

        document.getElementById('goal-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveGoal();
        });

        document.getElementById('note-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveNote();
        });
    }

    // Événements des filtres
    initFilterEvents() {
        document.getElementById('task-filter-status').addEventListener('change', () => {
            this.filterTasks();
        });

        document.getElementById('task-filter-category').addEventListener('change', () => {
            this.filterTasks();
        });

        document.getElementById('project-filter-status').addEventListener('change', () => {
            this.filterProjects();
        });

        document.getElementById('goal-filter-status').addEventListener('change', () => {
            this.filterGoals();
        });
    }

    // ===== GESTION DES VUES =====
    showView(viewName) {
        // Masquer toutes les vues
        document.querySelectorAll('.view').forEach(view => {
            view.classList.remove('active');
        });

        // Afficher la vue demandée
        document.getElementById(`${viewName}-view`).classList.add('active');

        // Mettre à jour la navigation
        document.querySelectorAll('.nav-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-view="${viewName}"]`).classList.add('active');

        this.currentView = viewName;

        // Charger les données de la vue
        switch (viewName) {
            case 'dashboard':
                this.updateDashboard();
                break;
            case 'tasks':
                this.loadTasks();
                break;
            case 'projects':
                this.loadProjects();
                break;
            case 'goals':
                this.loadGoals();
                break;
            case 'notes':
                this.loadNotes();
                break;
        }
    }

    // ===== TABLEAU DE BORD =====
    updateDashboard() {
        const stats = window.dataStorage.getStatistics();
        
        // Mettre à jour les statistiques
        document.getElementById('tasks-count').textContent = stats.tasks.total;
        document.getElementById('tasks-completed').textContent = `${stats.tasks.completed} terminées`;
        document.getElementById('tasks-pending').textContent = `${stats.tasks.pending} en cours`;

        document.getElementById('projects-count').textContent = stats.projects.total;
        document.getElementById('projects-active').textContent = `${stats.projects.active} actifs`;
        document.getElementById('projects-completed').textContent = `${stats.projects.completed} terminés`;

        document.getElementById('goals-count').textContent = stats.goals.total;
        document.getElementById('goals-completed').textContent = `${stats.goals.completed} atteints`;
        document.getElementById('goals-progress').textContent = `${stats.goals.inProgress} en cours`;

        // Mettre à jour l'activité récente
        this.loadRecentActivity();
    }

    loadRecentActivity() {
        const activities = window.dataStorage.getActivities();
        const activityList = document.getElementById('recent-activity-list');
        
        if (activities.length === 0) {
            activityList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clock"></i>
                    <h3>Aucune activité récente</h3>
                    <p>Commencez par créer vos premières tâches, projets ou objectifs !</p>
                </div>
            `;
            return;
        }

        const recentActivities = activities.slice(0, 10);
        activityList.innerHTML = recentActivities.map(activity => `
            <div class="activity-item fade-in">
                <div class="activity-text">${activity.action}</div>
                <div class="activity-time">${window.dataStorage.getRelativeTime(activity.timestamp)}</div>
            </div>
        `).join('');
    }

    // ===== GESTION DES TÂCHES =====
    loadTasks() {
        const tasks = window.dataStorage.getTasks();
        const filterStatus = document.getElementById('task-filter-status').value;
        const filterCategory = document.getElementById('task-filter-category').value;

        let filteredTasks = tasks;
        
        // Filtrer par statut
        if (filterStatus !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.status === filterStatus);
        }

        // Filtrer par catégorie
        if (filterCategory !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.category === filterCategory);
        }

        // Appliquer la recherche si nécessaire
        if (this.searchQuery) {
            const searchResults = window.dataStorage.searchAll(this.searchQuery);
            filteredTasks = filteredTasks.filter(task => 
                searchResults.tasks.find(t => t.id === task.id)
            );
        }

        this.renderTasks(filteredTasks);
    }

    renderTasks(tasks) {
        const tasksList = document.getElementById('tasks-list');
        
        if (tasks.length === 0) {
            tasksList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tasks"></i>
                    <h3>Aucune tâche</h3>
                    <p>Commencez par créer votre première tâche !</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = tasks.map(task => `
            <div class="item-card fade-in" data-id="${task.id}" onclick="app.editTask('${task.id}')">
                <div class="item-header">
                    <div>
                        <h3 class="item-title">${task.title}</h3>
                        ${task.description ? `<p class="item-description">${task.description}</p>` : ''}
                    </div>
                </div>
                
                <div class="item-meta">
                    ${task.category ? `<span class="badge badge-category">${task.category}</span>` : ''}
                    <span class="badge badge-priority-${task.priority}">${this.getPriorityLabel(task.priority)}</span>
                    <span class="badge badge-status-${task.status}">${this.getStatusLabel(task.status)}</span>
                </div>

                ${task.dueDate ? `
                    <div class="item-footer">
                        <small><i class="fas fa-calendar"></i> Échéance: ${this.formatDate(task.dueDate)}</small>
                    </div>
                ` : ''}

                <div class="item-actions">
                    <button class="btn-small ${task.status === 'completed' ? 'btn-secondary' : 'btn-primary'}" 
                            onclick="event.stopPropagation(); app.toggleTaskStatus('${task.id}')">
                        <i class="fas ${task.status === 'completed' ? 'fa-undo' : 'fa-check'}"></i>
                        ${task.status === 'completed' ? 'Marquer en cours' : 'Terminer'}
                    </button>
                    <button class="btn-small btn-danger" 
                            onclick="event.stopPropagation(); app.deleteTask('${task.id}')">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        `).join('');
    }

    filterTasks() {
        if (this.currentView === 'tasks') {
            this.loadTasks();
        }
    }

    openModal(type, itemId = null) {
        this.currentItemId = itemId;
        
        const modal = document.getElementById(`${type}-modal`);
        const title = document.getElementById(`${type}-modal-title`);
        const form = document.getElementById(`${type}-form`);

        // Réinitialiser le formulaire
        form.reset();

        // Charger les données si modification
        if (itemId) {
            this.loadItemData(type, itemId);
            title.textContent = `Modifier ${type === 'task' ? 'la tâche' : type === 'project' ? 'le projet' : type === 'goal' ? 'l\'objectif' : 'la note'}`;
        } else {
            title.textContent = `Nouvelle ${type === 'task' ? 'tâche' : type === 'project' ? 'projet' : type === 'goal' ? 'objectif' : 'note'}`;
        }

        modal.classList.add('active');
    }

    loadItemData(type, itemId) {
        let item;
        
        switch (type) {
            case 'task':
                item = window.dataStorage.getTasks().find(t => t.id === itemId);
                if (item) {
                    document.getElementById('task-title').value = item.title;
                    document.getElementById('task-description').value = item.description || '';
                    document.getElementById('task-priority').value = item.priority;
                    document.getElementById('task-status').value = item.status;
                    document.getElementById('task-category').value = item.category || '';
                    document.getElementById('task-due-date').value = item.dueDate ? item.dueDate.split('T')[0] : '';
                }
                break;
            case 'project':
                item = window.dataStorage.getProjects().find(p => p.id === itemId);
                if (item) {
                    document.getElementById('project-title').value = item.title;
                    document.getElementById('project-description').value = item.description || '';
                    document.getElementById('project-status').value = item.status;
                    document.getElementById('project-progress').value = item.progress || 0;
                    document.getElementById('project-category').value = item.category || '';
                }
                break;
            case 'goal':
                item = window.dataStorage.getGoals().find(g => g.id === itemId);
                if (item) {
                    document.getElementById('goal-title').value = item.title;
                    document.getElementById('goal-description').value = item.description || '';
                    document.getElementById('goal-status').value = item.status;
                    document.getElementById('goal-progress').value = item.progress || 0;
                    document.getElementById('goal-category').value = item.category || '';
                    document.getElementById('goal-target-date').value = item.targetDate ? item.targetDate.split('T')[0] : '';
                }
                break;
            case 'note':
                item = window.dataStorage.getNotes().find(n => n.id === itemId);
                if (item) {
                    document.getElementById('note-title').value = item.title || '';
                    const textarea = document.getElementById('note-content');
                    if (textarea) {
                        textarea.value = item.content || '';
                    }
                    document.getElementById('note-tags').value = item.tags ? item.tags.join(', ') : '';
                }
                break;
        }
    }

    closeModal() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
        this.currentItemId = null;
    }

    // ===== SAUVEGARDE DES DONNÉES =====
    saveTask() {
        const task = {
            id: this.currentItemId,
            title: document.getElementById('task-title').value,
            description: document.getElementById('task-description').value,
            priority: document.getElementById('task-priority').value,
            status: document.getElementById('task-status').value,
            category: document.getElementById('task-category').value,
            dueDate: document.getElementById('task-due-date').value
        };

        if (!task.title.trim()) {
            alert('Le titre est obligatoire');
            return;
        }

        window.dataStorage.saveTask(task);
        this.closeModal();
        this.loadTasks();
        this.updateDashboard();
        this.loadRecentActivity();
    }

    saveProject() {
        const project = {
            id: this.currentItemId,
            title: document.getElementById('project-title').value,
            description: document.getElementById('project-description').value,
            status: document.getElementById('project-status').value,
            progress: parseInt(document.getElementById('project-progress').value) || 0,
            category: document.getElementById('project-category').value
        };

        if (!project.title.trim()) {
            alert('Le nom du projet est obligatoire');
            return;
        }

        window.dataStorage.saveProject(project);
        this.closeModal();
        this.loadProjects();
        this.updateDashboard();
        this.loadRecentActivity();
    }

    saveGoal() {
        const goal = {
            id: this.currentItemId,
            title: document.getElementById('goal-title').value,
            description: document.getElementById('goal-description').value,
            status: document.getElementById('goal-status').value,
            progress: parseInt(document.getElementById('goal-progress').value) || 0,
            category: document.getElementById('goal-category').value,
            targetDate: document.getElementById('goal-target-date').value
        };

        if (!goal.title.trim()) {
            alert('L\'objectif est obligatoire');
            return;
        }

        window.dataStorage.saveGoal(goal);
        this.closeModal();
        this.loadGoals();
        this.updateDashboard();
        this.loadRecentActivity();
    }

    saveNote() {
        const textarea = document.getElementById('note-content');
        const note = {
            id: this.currentItemId,
            title: document.getElementById('note-title').value,
            content: textarea ? textarea.value : '',
            tags: document.getElementById('note-tags').value.split(',').map(tag => tag.trim()).filter(tag => tag)
        };

        if (!note.content.trim() && !note.title.trim()) {
            alert('Le contenu ou le titre est obligatoire');
            return;
        }

        window.dataStorage.saveNote(note);
        this.closeModal();
        this.loadNotes();
        this.updateDashboard();
        this.loadRecentActivity();
    }

    // ===== ACTIONS SUR LES ÉLÉMENTS =====
    editTask(taskId) {
        this.openModal('task', taskId);
    }

    deleteTask(taskId) {
        if (confirm('Voulez-vous vraiment supprimer cette tâche ?')) {
            window.dataStorage.deleteTask(taskId);
            this.loadTasks();
            this.updateDashboard();
            this.loadRecentActivity();
        }
    }

    toggleTaskStatus(taskId) {
        window.dataStorage.toggleTaskStatus(taskId);
        this.loadTasks();
        this.updateDashboard();
        this.loadRecentActivity();
    }

    // ===== GESTION DES PROJETS =====
    loadProjects() {
        const projects = window.dataStorage.getProjects();
        const filterStatus = document.getElementById('project-filter-status').value;

        let filteredProjects = projects;
        
        if (filterStatus !== 'all') {
            filteredProjects = filteredProjects.filter(project => project.status === filterStatus);
        }

        // Appliquer la recherche si nécessaire
        if (this.searchQuery) {
            const searchResults = window.dataStorage.searchAll(this.searchQuery);
            filteredProjects = filteredProjects.filter(project => 
                searchResults.projects.find(p => p.id === project.id)
            );
        }

        this.renderProjects(filteredProjects);
    }

    renderProjects(projects) {
        const projectsList = document.getElementById('projects-list');
        
        if (projects.length === 0) {
            projectsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-project-diagram"></i>
                    <h3>Aucun projet</h3>
                    <p>Commencez par créer votre premier projet !</p>
                </div>
            `;
            return;
        }

        projectsList.innerHTML = projects.map(project => `
            <div class="item-card fade-in" data-id="${project.id}" onclick="app.editProject('${project.id}')">
                <div class="item-header">
                    <div>
                        <h3 class="item-title">${project.title}</h3>
                        ${project.description ? `<p class="item-description">${project.description}</p>` : ''}
                    </div>
                </div>

                <div class="item-meta">
                    ${project.category ? `<span class="badge badge-category">${project.category}</span>` : ''}
                    <span class="badge badge-status-${project.status}">${this.getProjectStatusLabel(project.status)}</span>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${project.progress}%"></div>
                </div>
                <small>Progression: ${project.progress}%</small>

                <div class="item-actions">
                    <button class="btn-small btn-primary" onclick="event.stopPropagation(); app.updateProjectProgress('${project.id}')">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn-small btn-danger" 
                            onclick="event.stopPropagation(); app.deleteProject('${project.id}')">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        `).join('');
    }

    filterProjects() {
        if (this.currentView === 'projects') {
            this.loadProjects();
        }
    }

    editProject(projectId) {
        this.openModal('project', projectId);
    }

    deleteProject(projectId) {
        if (confirm('Voulez-vous vraiment supprimer ce projet ?')) {
            window.dataStorage.deleteProject(projectId);
            this.loadProjects();
            this.updateDashboard();
            this.loadRecentActivity();
        }
    }

    updateProjectProgress(projectId) {
        const project = window.dataStorage.getProjects().find(p => p.id === projectId);
        if (project) {
            const newProgress = prompt('Nouvelle progression (0-100%):', project.progress);
            if (newProgress !== null) {
                const progress = parseInt(newProgress);
                if (progress >= 0 && progress <= 100) {
                    project.progress = progress;
                    window.dataStorage.saveProject(project);
                    this.loadProjects();
                    this.updateDashboard();
                } else {
                    alert('La progression doit être entre 0 et 100');
                }
            }
        }
    }

    // ===== GESTION DES OBJECTIFS =====
    loadGoals() {
        const goals = window.dataStorage.getGoals();
        const filterStatus = document.getElementById('goal-filter-status').value;

        let filteredGoals = goals;
        
        if (filterStatus !== 'all') {
            filteredGoals = filteredGoals.filter(goal => goal.status === filterStatus);
        }

        // Appliquer la recherche si nécessaire
        if (this.searchQuery) {
            const searchResults = window.dataStorage.searchAll(this.searchQuery);
            filteredGoals = filteredGoals.filter(goal => 
                searchResults.goals.find(g => g.id === goal.id)
            );
        }

        this.renderGoals(filteredGoals);
    }

    renderGoals(goals) {
        const goalsList = document.getElementById('goals-list');
        
        if (goals.length === 0) {
            goalsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bullseye"></i>
                    <h3>Aucun objectif</h3>
                    <p>Commencez par créer votre premier objectif !</p>
                </div>
            `;
            return;
        }

        goalsList.innerHTML = goals.map(goal => `
            <div class="item-card fade-in" data-id="${goal.id}" onclick="app.editGoal('${goal.id}')">
                <div class="item-header">
                    <div>
                        <h3 class="item-title">${goal.title}</h3>
                        ${goal.description ? `<p class="item-description">${goal.description}</p>` : ''}
                    </div>
                </div>

                <div class="item-meta">
                    ${goal.category ? `<span class="badge badge-category">${goal.category}</span>` : ''}
                    <span class="badge badge-status-${goal.status}">${this.getGoalStatusLabel(goal.status)}</span>
                </div>

                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${goal.progress}%"></div>
                </div>
                <small>Progression: ${goal.progress}%</small>

                ${goal.targetDate ? `
                    <div class="item-footer">
                        <small><i class="fas fa-calendar"></i> Date cible: ${this.formatDate(goal.targetDate)}</small>
                    </div>
                ` : ''}

                <div class="item-actions">
                    <button class="btn-small btn-primary" onclick="event.stopPropagation(); app.updateGoalProgress('${goal.id}')">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn-small btn-danger" 
                            onclick="event.stopPropagation(); app.deleteGoal('${goal.id}')">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        `).join('');
    }

    filterGoals() {
        if (this.currentView === 'goals') {
            this.loadGoals();
        }
    }

    editGoal(goalId) {
        this.openModal('goal', goalId);
    }

    deleteGoal(goalId) {
        if (confirm('Voulez-vous vraiment supprimer cet objectif ?')) {
            window.dataStorage.deleteGoal(goalId);
            this.loadGoals();
            this.updateDashboard();
            this.loadRecentActivity();
        }
    }

    updateGoalProgress(goalId) {
        const goal = window.dataStorage.getGoals().find(g => g.id === goalId);
        if (goal) {
            const newProgress = prompt('Nouvelle progression (0-100%):', goal.progress);
            if (newProgress !== null) {
                const progress = parseInt(newProgress);
                if (progress >= 0 && progress <= 100) {
                    goal.progress = progress;
                    window.dataStorage.saveGoal(goal);
                    this.loadGoals();
                    this.updateDashboard();
                } else {
                    alert('La progression doit être entre 0 et 100');
                }
            }
        }
    }

    // ===== GESTION DES NOTES =====
    loadNotes() {
        const notes = window.dataStorage.getNotes();

        // Appliquer la recherche si nécessaire
        let filteredNotes = notes;
        if (this.searchQuery) {
            const searchResults = window.dataStorage.searchAll(this.searchQuery);
            filteredNotes = notes.filter(note => 
                searchResults.notes.find(n => n.id === note.id)
            );
        }

        this.renderNotes(filteredNotes);
    }

    renderNotes(notes) {
        const notesList = document.getElementById('notes-list');
        
        if (notes.length === 0) {
            notesList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-sticky-note"></i>
                    <h3>Aucune note</h3>
                    <p>Commencez par créer votre première note !</p>
                </div>
            `;
            return;
        }

        notesList.innerHTML = notes.map(note => `
            <div class="note-card fade-in" data-id="${note.id}" onclick="app.editNote('${note.id}')">
                <h3 class="note-title">${note.title || 'Sans titre'}</h3>
                <div class="note-content">${note.content}</div>
                ${note.tags && note.tags.length > 0 ? `
                    <div class="note-tags">
                        ${note.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
                <div class="item-actions">
                    <button class="btn-small btn-danger" 
                            onclick="event.stopPropagation(); app.deleteNote('${note.id}')">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        `).join('');
    }

    editNote(noteId) {
        this.openModal('note', noteId);
    }

    deleteNote(noteId) {
        if (confirm('Voulez-vous vraiment supprimer cette note ?')) {
            window.dataStorage.deleteNote(noteId);
            this.loadNotes();
            this.updateDashboard();
            this.loadRecentActivity();
        }
    }

    // ===== RECHERCHE =====
    performSearch() {
        if (!this.searchQuery.trim()) {
            // Si pas de recherche, recharger la vue actuelle
            this.showView(this.currentView);
            return;
        }

        // Recherche globale - afficher les résultats dans une vue spéciale
        this.showSearchResults();
    }

    showSearchResults() {
        const results = window.dataStorage.searchAll(this.searchQuery);
        
        // Créer ou mettre à jour la vue de recherche
        let searchView = document.getElementById('search-view');
        if (!searchView) {
            searchView = document.createElement('div');
            searchView.id = 'search-view';
            searchView.className = 'view';
            document.querySelector('.main-content').appendChild(searchView);
        }

        searchView.innerHTML = `
            <div class="view-header">
                <h2><i class="fas fa-search"></i> Résultats de recherche pour "${this.searchQuery}"</h2>
                <button class="btn-secondary" onclick="app.clearSearch()">
                    <i class="fas fa-times"></i> Effacer
                </button>
            </div>
            
            <div class="search-results">
                ${this.renderSearchResults(results)}
            </div>
        `;

        this.showView('search');
    }

    renderSearchResults(results) {
        let html = '';
        
        if (results.tasks.length > 0) {
            html += `
                <div class="search-section">
                    <h3><i class="fas fa-tasks"></i> Tâches (${results.tasks.length})</h3>
                    <div class="items-grid">
                        ${results.tasks.map(task => this.renderTaskCard(task)).join('')}
                    </div>
                </div>
            `;
        }

        if (results.projects.length > 0) {
            html += `
                <div class="search-section">
                    <h3><i class="fas fa-project-diagram"></i> Projets (${results.projects.length})</h3>
                    <div class="items-grid">
                        ${results.projects.map(project => this.renderProjectCard(project)).join('')}
                    </div>
                </div>
            `;
        }

        if (results.goals.length > 0) {
            html += `
                <div class="search-section">
                    <h3><i class="fas fa-bullseye"></i> Objectifs (${results.goals.length})</h3>
                    <div class="items-grid">
                        ${results.goals.map(goal => this.renderGoalCard(goal)).join('')}
                    </div>
                </div>
            `;
        }

        if (results.notes.length > 0) {
            html += `
                <div class="search-section">
                    <h3><i class="fas fa-sticky-note"></i> Notes (${results.notes.length})</h3>
                    <div class="notes-grid">
                        ${results.notes.map(note => this.renderNoteCard(note)).join('')}
                    </div>
                </div>
            `;
        }

        if (!html) {
            html = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Aucun résultat</h3>
                    <p>Aucun élément ne correspond à votre recherche.</p>
                </div>
            `;
        }

        return html;
    }

    renderTaskCard(task) {
        return `
            <div class="item-card" data-id="${task.id}" onclick="app.editTask('${task.id}')">
                <h3 class="item-title">${task.title}</h3>
                ${task.description ? `<p class="item-description">${task.description}</p>` : ''}
                <div class="item-meta">
                    ${task.category ? `<span class="badge badge-category">${task.category}</span>` : ''}
                    <span class="badge badge-priority-${task.priority}">${this.getPriorityLabel(task.priority)}</span>
                    <span class="badge badge-status-${task.status}">${this.getStatusLabel(task.status)}</span>
                </div>
            </div>
        `;
    }

    renderProjectCard(project) {
        return `
            <div class="item-card" data-id="${project.id}" onclick="app.editProject('${project.id}')">
                <h3 class="item-title">${project.title}</h3>
                ${project.description ? `<p class="item-description">${project.description}</p>` : ''}
                <div class="item-meta">
                    ${project.category ? `<span class="badge badge-category">${project.category}</span>` : ''}
                    <span class="badge badge-status-${project.status}">${this.getProjectStatusLabel(project.status)}</span>
                </div>
                <small>Progression: ${project.progress}%</small>
            </div>
        `;
    }

    renderGoalCard(goal) {
        return `
            <div class="item-card" data-id="${goal.id}" onclick="app.editGoal('${goal.id}')">
                <h3 class="item-title">${goal.title}</h3>
                ${goal.description ? `<p class="item-description">${goal.description}</p>` : ''}
                <div class="item-meta">
                    ${goal.category ? `<span class="badge badge-category">${goal.category}</span>` : ''}
                    <span class="badge badge-status-${goal.status}">${this.getGoalStatusLabel(goal.status)}</span>
                </div>
                <small>Progression: ${goal.progress}%</small>
            </div>
        `;
    }

    renderNoteCard(note) {
        return `
            <div class="note-card" data-id="${note.id}" onclick="app.editNote('${note.id}')">
                <h3 class="note-title">${note.title || 'Sans titre'}</h3>
                <div class="note-content">${note.content}</div>
                ${note.tags && note.tags.length > 0 ? `
                    <div class="note-tags">
                        ${note.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                ` : ''}
            </div>
        `;
    }

    clearSearch() {
        document.getElementById('search-input').value = '';
        this.searchQuery = '';
        this.showView('dashboard');
    }

    // ===== THÈME =====
    toggleTheme() {
        const settings = window.dataStorage.getSettings();
        const newTheme = settings.theme === 'light' ? 'dark' : 'light';
        
        window.dataStorage.saveSettings({ theme: newTheme });
        this.applyTheme(newTheme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const themeIcon = document.querySelector('#theme-toggle i');
        themeIcon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    loadSettings() {
        const settings = window.dataStorage.getSettings();
        this.applyTheme(settings.theme);
    }

    // ===== CHARGEMENT DES CATÉGORIES =====
    loadCategories() {
        const categories = window.dataStorage.getAllCategories();
        const categorySelect = document.getElementById('task-filter-category');
        
        // Vider les options existantes sauf "Toutes les catégories"
        categorySelect.innerHTML = '<option value="all">Toutes les catégories</option>';
        
        // Ajouter les catégories
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categorySelect.appendChild(option);
        });
    }

    // ===== UTILITAIRES =====
    getPriorityLabel(priority) {
        const labels = {
            low: 'Faible',
            medium: 'Moyenne',
            high: 'Haute'
        };
        return labels[priority] || priority;
    }

    getStatusLabel(status) {
        const labels = {
            pending: 'En cours',
            completed: 'Terminée'
        };
        return labels[status] || status;
    }

    getProjectStatusLabel(status) {
        const labels = {
            active: 'Actif',
            completed: 'Terminé',
            paused: 'Suspendu'
        };
        return labels[status] || status;
    }

    getGoalStatusLabel(status) {
        const labels = {
            'in-progress': 'En cours',
            completed: 'Atteint',
            paused: 'Suspendu'
        };
        return labels[status] || status;
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR');
    }
}

// Initialisation de l'application
const app = new CarnetDeSuivi();
