/* Flutter Projects Section JS */
import { openModal } from '../../main.js';

const projectData = {
    selfspace: {
        title: 'Selfspace',
        subtitle: 'Personal Wellness App',
        screens: [
            'assets/flutter_assets/selfspace_assets/main.png',
            'assets/flutter_assets/selfspace_assets/1.png',
            'assets/flutter_assets/selfspace_assets/2.png',
            'assets/flutter_assets/selfspace_assets/3.png',
            'assets/flutter_assets/selfspace_assets/4.png',
            'assets/flutter_assets/selfspace_assets/5.png'
        ]
    },
    smartmeet: {
        title: 'SmartMeet',
        subtitle: 'Meeting Scheduling App',
        screens: [
            'assets/flutter_assets/smartmeet_assets/main.png',
            'assets/flutter_assets/smartmeet_assets/01.png',
            'assets/flutter_assets/smartmeet_assets/02.png',
            'assets/flutter_assets/smartmeet_assets/3.png',
            'assets/flutter_assets/smartmeet_assets/4.png',
            'assets/flutter_assets/smartmeet_assets/5.png'
        ]
    },
    walley: {
        title: 'Walley',
        subtitle: 'Expense Tracking App',
        screens: [
            'assets/flutter_assets/walley_assets/main.png',
            'assets/flutter_assets/walley_assets/1.png',
            'assets/flutter_assets/walley_assets/2.png',
            'assets/flutter_assets/walley_assets/3.png',
            'assets/flutter_assets/walley_assets/4.png',
            'assets/flutter_assets/walley_assets/5.png'
        ]
    }
};

export function init() {
    document.querySelectorAll('.view-project-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.flutter-project-card');
            const projectId = card.dataset.project;
            if (projectData[projectId]) {
                showProjectModal(projectData[projectId]);
            }
        });
    });
}

function showProjectModal(project) {
    const screensHtml = project.screens.map(img =>
        `<img src="${img}" alt="${project.title}" class="modal-app-screen">`
    ).join('');

    const content = `
        <div class="flutter-project-modal">
            <span class="badge">${project.subtitle}</span>
            <h2>${project.title}</h2>
            <div class="modal-screens-gallery">
                ${screensHtml}
            </div>
        </div>
    `;

    openModal(content);
}
