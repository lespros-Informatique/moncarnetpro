// Système de gestion des données pour le carnet de suivi
class DataStorage {
    constructor() {
        this.keys = {
            tasks: 'carnet_tasks',
            projects: 'carnet_projects', 
            goals: 'carnet_goals',
            notes: 'carnet_notes',
            settings: 'carnet_settings',
            activity: 'carnet_activity'
        };
        
        this.initializeData();
    }

    // Initialiser les données par défaut si nécessaire
    initializeData() {
        Object.values(this.keys).forEach(key => {
            if (!localStorage.getItem(key)) {
                localStorage.setItem(key, JSON.stringify([]));
            }
        });
    }

    // Générer un ID unique
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Ajouter une activité au journal
    addActivity(type, item) {
        const activities = this.getActivities();
        const activity = {
            id: this.generateId(),
            type: type,
            action: this.getActionText(type, item),
            timestamp: new Date().toISOString(),
            item: item
        };
        
        activities.unshift(activity);
        
        // Garder seulement les 50 dernières activités
        if (activities.length > 50) {
            activities.splice(50);
        }
        
        localStorage.setItem(this.keys.activity, JSON.stringify(activities));
    }

    // Obtenir le texte d'action selon le type
    getActionText(type, item) {
        const actionMap = {
            task_created: `Tâche créée: ${item.title}`,
            task_updated: `Tâche modifiée: ${item.title}`,
            task_deleted: `Tâche supprimée: ${item.title}`,
            task_completed: `Tâche terminée: ${item.title}`,
            project_created: `Projet créé: ${item.title}`,
            project_updated: `Projet modifié: ${item.title}`,
            project_deleted: `Projet supprimé: ${item.title}`,
            goal_created: `Objectif créé: ${item.title}`,
            goal_updated: `Objectif modifié: ${item.title}`,
            goal_deleted: `Objectif supprimé: ${item.title}`,
            note_created: `Note créée: ${item.title || 'Sans titre'}`,
            note_updated: `Note modifiée: ${item.title || 'Sans titre'}`,
            note_deleted: `Note supprimée: ${item.title || 'Sans titre'}`
        };
        
        return actionMap[type] || `Activité: ${type}`;
    }

    // Formatage du temps relatif
    getRelativeTime(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diffInSeconds = Math.floor((now - time) / 1000);
        
        if (diffInSeconds < 60) return "À l'instant";
        if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
        if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
        return `Il y a ${Math.floor(diffInSeconds / 86400)} j`;
    }

    // ===== GESTION DES TÂCHES =====
    getTasks() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.tasks)) || [];
        } catch (error) {
            console.error('Erreur lors de la lecture des tâches:', error);
            return [];
        }
    }

    saveTask(task) {
        const tasks = this.getTasks();
        
        if (!task.id) {
            task.id = this.generateId();
            task.createdAt = new Date().toISOString();
            tasks.push(task);
            this.addActivity('task_created', task);
        } else {
            const index = tasks.findIndex(t => t.id === task.id);
            if (index !== -1) {
                tasks[index] = { ...tasks[index], ...task, updatedAt: new Date().toISOString() };
                this.addActivity('task_updated', tasks[index]);
            } else {
                tasks.push(task);
                this.addActivity('task_created', task);
            }
        }
        
        localStorage.setItem(this.keys.tasks, JSON.stringify(tasks));
        return task;
    }

    deleteTask(taskId) {
        const tasks = this.getTasks();
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        
        if (taskIndex !== -1) {
            const task = tasks[taskIndex];
            tasks.splice(taskIndex, 1);
            localStorage.setItem(this.keys.tasks, JSON.stringify(tasks));
            this.addActivity('task_deleted', task);
            return true;
        }
        return false;
    }

    toggleTaskStatus(taskId) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.id === taskId);
        
        if (task) {
            task.status = task.status === 'completed' ? 'pending' : 'completed';
            task.completedAt = task.status === 'completed' ? new Date().toISOString() : null;
            localStorage.setItem(this.keys.tasks, JSON.stringify(tasks));
            
            const activityType = task.status === 'completed' ? 'task_completed' : 'task_updated';
            this.addActivity(activityType, task);
            return task;
        }
        return null;
    }

    // ===== GESTION DES PROJETS =====
    getProjects() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.projects)) || [];
        } catch (error) {
            console.error('Erreur lors de la lecture des projets:', error);
            return [];
        }
    }

    saveProject(project) {
        const projects = this.getProjects();
        
        if (!project.id) {
            project.id = this.generateId();
            project.createdAt = new Date().toISOString();
            projects.push(project);
            this.addActivity('project_created', project);
        } else {
            const index = projects.findIndex(p => p.id === project.id);
            if (index !== -1) {
                projects[index] = { ...projects[index], ...project, updatedAt: new Date().toISOString() };
                this.addActivity('project_updated', projects[index]);
            } else {
                projects.push(project);
                this.addActivity('project_created', project);
            }
        }
        
        localStorage.setItem(this.keys.projects, JSON.stringify(projects));
        return project;
    }

    deleteProject(projectId) {
        const projects = this.getProjects();
        const projectIndex = projects.findIndex(p => p.id === projectId);
        
        if (projectIndex !== -1) {
            const project = projects[projectIndex];
            projects.splice(projectIndex, 1);
            localStorage.setItem(this.keys.projects, JSON.stringify(projects));
            this.addActivity('project_deleted', project);
            return true;
        }
        return false;
    }

    // ===== GESTION DES OBJECTIFS =====
    getGoals() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.goals)) || [];
        } catch (error) {
            console.error('Erreur lors de la lecture des objectifs:', error);
            return [];
        }
    }

    saveGoal(goal) {
        const goals = this.getGoals();
        
        if (!goal.id) {
            goal.id = this.generateId();
            goal.createdAt = new Date().toISOString();
            goals.push(goal);
            this.addActivity('goal_created', goal);
        } else {
            const index = goals.findIndex(g => g.id === goal.id);
            if (index !== -1) {
                goals[index] = { ...goals[index], ...goal, updatedAt: new Date().toISOString() };
                this.addActivity('goal_updated', goals[index]);
            } else {
                goals.push(goal);
                this.addActivity('goal_created', goal);
            }
        }
        
        localStorage.setItem(this.keys.goals, JSON.stringify(goals));
        return goal;
    }

    deleteGoal(goalId) {
        const goals = this.getGoals();
        const goalIndex = goals.findIndex(g => g.id === goalId);
        
        if (goalIndex !== -1) {
            const goal = goals[goalIndex];
            goals.splice(goalIndex, 1);
            localStorage.setItem(this.keys.goals, JSON.stringify(goals));
            this.addActivity('goal_deleted', goal);
            return true;
        }
        return false;
    }

    // ===== GESTION DES NOTES =====
    getNotes() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.notes)) || [];
        } catch (error) {
            console.error('Erreur lors de la lecture des notes:', error);
            return [];
        }
    }

    saveNote(note) {
        const notes = this.getNotes();
        
        if (!note.id) {
            note.id = this.generateId();
            note.createdAt = new Date().toISOString();
            notes.push(note);
            this.addActivity('note_created', note);
        } else {
            const index = notes.findIndex(n => n.id === note.id);
            if (index !== -1) {
                notes[index] = { ...notes[index], ...note, updatedAt: new Date().toISOString() };
                this.addActivity('note_updated', notes[index]);
            } else {
                notes.push(note);
                this.addActivity('note_created', note);
            }
        }
        
        localStorage.setItem(this.keys.notes, JSON.stringify(notes));
        return note;
    }

    deleteNote(noteId) {
        const notes = this.getNotes();
        const noteIndex = notes.findIndex(n => n.id === noteId);
        
        if (noteIndex !== -1) {
            const note = notes[noteIndex];
            notes.splice(noteIndex, 1);
            localStorage.setItem(this.keys.notes, JSON.stringify(notes));
            this.addActivity('note_deleted', note);
            return true;
        }
        return false;
    }

    // ===== GESTION DES ACTIVITÉS =====
    getActivities() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.activity)) || [];
        } catch (error) {
            console.error('Erreur lors de la lecture des activités:', error);
            return [];
        }
    }

    // ===== GESTION DES PARAMÈTRES =====
    getSettings() {
        try {
            return JSON.parse(localStorage.getItem(this.keys.settings)) || {
                theme: 'light',
                autoSave: true,
                notifications: true
            };
        } catch (error) {
            console.error('Erreur lors de la lecture des paramètres:', error);
            return { theme: 'light', autoSave: true, notifications: true };
        }
    }

    saveSettings(settings) {
        const currentSettings = this.getSettings();
        const newSettings = { ...currentSettings, ...settings };
        localStorage.setItem(this.keys.settings, JSON.stringify(newSettings));
        return newSettings;
    }

    // ===== FONCTIONS DE RECHERCHE =====
    searchAll(query) {
        const searchTerm = query.toLowerCase();
        const results = {
            tasks: [],
            projects: [],
            goals: [],
            notes: []
        };

        // Recherche dans les tâches
        const tasks = this.getTasks();
        results.tasks = tasks.filter(task => 
            task.title.toLowerCase().includes(searchTerm) ||
            (task.description && task.description.toLowerCase().includes(searchTerm)) ||
            (task.category && task.category.toLowerCase().includes(searchTerm))
        );

        // Recherche dans les projets
        const projects = this.getProjects();
        results.projects = projects.filter(project => 
            project.title.toLowerCase().includes(searchTerm) ||
            (project.description && project.description.toLowerCase().includes(searchTerm)) ||
            (project.category && project.category.toLowerCase().includes(searchTerm))
        );

        // Recherche dans les objectifs
        const goals = this.getGoals();
        results.goals = goals.filter(goal => 
            goal.title.toLowerCase().includes(searchTerm) ||
            (goal.description && goal.description.toLowerCase().includes(searchTerm)) ||
            (goal.category && goal.category.toLowerCase().includes(searchTerm))
        );

        // Recherche dans les notes
        const notes = this.getNotes();
        results.notes = notes.filter(note => 
            (note.title && note.title.toLowerCase().includes(searchTerm)) ||
            (note.content && note.content.toLowerCase().includes(searchTerm)) ||
            (note.tags && note.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
        );

        return results;
    }

    // ===== STATISTIQUES =====
    getStatistics() {
        const tasks = this.getTasks();
        const projects = this.getProjects();
        const goals = this.getGoals();
        const notes = this.getNotes();

        return {
            tasks: {
                total: tasks.length,
                completed: tasks.filter(t => t.status === 'completed').length,
                pending: tasks.filter(t => t.status === 'pending').length
            },
            projects: {
                total: projects.length,
                active: projects.filter(p => p.status === 'active').length,
                completed: projects.filter(p => p.status === 'completed').length,
                paused: projects.filter(p => p.status === 'paused').length
            },
            goals: {
                total: goals.length,
                inProgress: goals.filter(g => g.status === 'in-progress').length,
                completed: goals.filter(g => g.status === 'completed').length,
                paused: goals.filter(g => g.status === 'paused').length
            },
            notes: {
                total: notes.length
            }
        };
    }

    // ===== EXPORT/IMPORT =====
    exportAllData() {
        const data = {
            tasks: this.getTasks(),
            projects: this.getProjects(),
            goals: this.getGoals(),
            notes: this.getNotes(),
            activities: this.getActivities(),
            settings: this.getSettings(),
            exportDate: new Date().toISOString()
        };
        
        return JSON.stringify(data, null, 2);
    }

    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            if (data.tasks) localStorage.setItem(this.keys.tasks, JSON.stringify(data.tasks));
            if (data.projects) localStorage.setItem(this.keys.projects, JSON.stringify(data.projects));
            if (data.goals) localStorage.setItem(this.keys.goals, JSON.stringify(data.goals));
            if (data.notes) localStorage.setItem(this.keys.notes, JSON.stringify(data.notes));
            if (data.activities) localStorage.setItem(this.keys.activity, JSON.stringify(data.activities));
            if (data.settings) localStorage.setItem(this.keys.settings, JSON.stringify(data.settings));
            
            return true;
        } catch (error) {
            console.error('Erreur lors de l\'importation:', error);
            return false;
        }
    }

    // ===== UTILITAIRES =====
    clearAllData() {
        Object.values(this.keys).forEach(key => {
            localStorage.removeItem(key);
        });
        this.initializeData();
    }

    getStorageSize() {
        let total = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key) && key.startsWith('carnet_')) {
                total += localStorage[key].length;
            }
        }
        return (total / 1024).toFixed(2); // En KB
    }

    // Obtenir toutes les catégories uniques
    getAllCategories() {
        const tasks = this.getTasks();
        const projects = this.getProjects();
        const goals = this.getGoals();
        
        const categories = new Set();
        
        tasks.forEach(task => {
            if (task.category) categories.add(task.category);
        });
        
        projects.forEach(project => {
            if (project.category) categories.add(project.category);
        });
        
        goals.forEach(goal => {
            if (goal.category) categories.add(goal.category);
        });
        
        return Array.from(categories).sort();
    }
}

// Instance globale du stockage
window.dataStorage = new DataStorage();
