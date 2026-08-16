document.addEventListener('DOMContentLoaded', () => {
    // Current User Logic
    const currentUser = JSON.parse(localStorage.getItem('campusPulseUser')) || { id: 'U-9999', name: 'Guest', role: 'student' };

    // --- INIT DATA STORE ---
    if (!localStorage.getItem('campusPulseDataV3')) {
        const dummyData = {
            complaints: [
                {
                    id: 'CMP-2026-001',
                    title: 'Wi-Fi not working in Block B',
                    category: 'IT/Wi-Fi',
                    desc: 'The Wi-Fi network has been completely unreachable since yesterday evening.',
                    location: 'Block B, 2nd Floor',
                    createdBy: 'U-1111',
                    creatorName: 'Alice Smith',
                    createdAt: new Date(Date.now() - 86400000).toISOString(),
                    status: 'In Progress',
                    priority: 'High',
                    supporters: ['U-1111', currentUser.id, 'U-2222', 'U-3333'],
                    comments: [{ userId: 'U-2222', name: 'Bob', text: 'Facing this too', date: new Date().toLocaleString() }],
                    adminReply: 'We have dispatched a technician.',
                    assignedTo: 'IT Department',
                    assignedAt: new Date(Date.now() - 40000000).toISOString(),
                    escalated: true,
                    resolvedAt: null,
                    closedAt: null,
                    statusHistory: [
                        { status: 'Submitted', timestamp: new Date(Date.now() - 86400000).toISOString(), note: 'Complaint filed.' },
                        { status: 'Under Review', timestamp: new Date(Date.now() - 60000000).toISOString(), note: 'Reviewed by admin.' },
                        { status: 'Assigned', timestamp: new Date(Date.now() - 40000000).toISOString(), note: 'Assigned to IT.' },
                        { status: 'In Progress', timestamp: new Date(Date.now() - 30000000).toISOString(), note: 'Technician working on it.' }
                    ]
                },
                {
                    id: 'CMP-2026-002',
                    title: 'Water cooler broken',
                    category: 'Infrastructure',
                    desc: 'Water is leaking continuously.',
                    location: 'Block A, Ground Floor',
                    createdBy: 'U-2222',
                    creatorName: 'Bob Jones',
                    createdAt: new Date(Date.now() - 172800000).toISOString(),
                    status: 'Resolved',
                    priority: 'Medium',
                    supporters: ['U-2222', 'U-3333'],
                    comments: [],
                    adminReply: 'Plumber has fixed the leak.',
                    assignedTo: 'Maintenance',
                    assignedAt: new Date(Date.now() - 150000000).toISOString(),
                    escalated: false,
                    resolvedAt: new Date(Date.now() - 10000000).toISOString(),
                    closedAt: null,
                    statusHistory: [
                        { status: 'Submitted', timestamp: new Date(Date.now() - 172800000).toISOString(), note: 'Filed.' },
                        { status: 'Resolved', timestamp: new Date(Date.now() - 10000000).toISOString(), note: 'Fixed leak.' }
                    ]
                }
            ],
            notifications: []
        };
        localStorage.setItem('campusPulseDataV3', JSON.stringify(dummyData));
    }

    let db = JSON.parse(localStorage.getItem('campusPulseDataV3'));

    const saveData = () => {
        localStorage.setItem('campusPulseDataV3', JSON.stringify(db));
    };

    const addNotification = (userId, message) => {
        db.notifications.push({
            id: 'NOT-' + Date.now(),
            userId: userId,
            message: message,
            isRead: false,
            timestamp: new Date().toISOString()
        });
        saveData();
        renderNotificationsBadge();
    };

    // --- HELPERS ---
    const getComputedPriority = (priority, supporterCount) => {
        if (supporterCount >= 10 || priority === 'Critical') return 'Critical';
        if (supporterCount >= 5 && priority !== 'Critical') return 'High';
        return priority;
    };

    const formatDate = (isoString) => {
        const d = new Date(isoString);
        return d.toLocaleDateString() + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getBadgeClass = (status) => {
        if (['Submitted', 'Under Review', 'Assigned'].includes(status)) return 'badge badge-pending';
        if (status === 'In Progress') return 'badge badge-progress';
        if (status === 'Resolved') return 'badge badge-resolved';
        if (status === 'Reopened') return 'badge badge-pending';
        if (status === 'Closed') return 'badge badge-resolved';
        return 'badge';
    };

    const getPriorityBadgeClass = (priority) => {
        if (priority === 'Critical') return 'badge-priority priority-Critical';
        if (priority === 'High') return 'badge-priority priority-High';
        if (priority === 'Medium') return 'badge-priority priority-Medium';
        return 'badge-priority priority-Low';
    };

    // --- UI RENDER LOGIC ---
    const buildComplaintHTML = (c, isFeed) => {
        const supportCount = c.supporters.length;
        const hasSupported = c.supporters.includes(currentUser.id);
        const computedPriority = getComputedPriority(c.priority, supportCount);

        let headerIcons = '';
        if (c.escalated) headerIcons += `<span class="escalated-badge"><i class="fa-solid fa-triangle-exclamation"></i> Escalated</span> `;
        if (supportCount >= 3) headerIcons += `<div class="trending-badge"><i class="fa-solid fa-fire"></i> Trending</div>`;

        return `
            <div class="complaint-header">
                <div class="complaint-title-group">
                    <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap;">
                        <span class="complaint-title">${c.title}</span>
                        ${headerIcons}
                    </div>
                    <div class="complaint-meta">
                        <span><i class="fa-solid fa-fingerprint"></i> ${c.id}</span>
                        <span><i class="fa-solid fa-tag"></i> ${c.category}</span>
                        <span><i class="fa-regular fa-clock"></i> ${formatDate(c.createdAt)}</span>
                        ${c.assignedTo ? `<span><i class="fa-solid fa-helmet-safety"></i> ${c.assignedTo}</span>` : ''}
                    </div>
                </div>
                <div style="display: flex; flex-direction: column; gap: 4px; align-items: flex-end;">
                    <span class="${getBadgeClass(c.status)}">${c.status}</span>
                    <span class="${getPriorityBadgeClass(computedPriority)}">${computedPriority}</span>
                </div>
            </div>
            
            <div class="complaint-desc">${c.desc}</div>

            ${c.adminReply ? `
            <div style="background: #ECFDF5; border: 1px solid #A7F3D0; padding: 10px; border-radius: 6px; font-size: 12px; color: #065F46; margin-top:8px;">
                <strong><i class="fa-solid fa-user-shield"></i> Official Response:</strong> ${c.adminReply}
            </div>` : ''}
            
            <div class="complaint-footer">
                <div style="font-size: 11px; color: var(--text-light);">
                    From: <strong>${c.creatorName}</strong> 
                    <br><span style="color:#2563eb; font-weight: 500;">${supportCount} students affected</span>
                </div>
                <div style="display: flex; gap: 12px; align-items: center;">
                    <span class="comment-icon"><i class="fa-regular fa-comment"></i> ${c.comments.length}</span>
                    <button type="button" class="support-btn ${hasSupported ? 'supported' : ''}" data-id="${c.id}" ${currentUser.role !== 'student' ? 'disabled' : ''}>
                        <i class="fa-solid fa-thumbs-up"></i> 
                        <span class="support-count">${supportCount}</span> 
                    </button>
                    <button type="button" class="btn-secondary btn-small view-details-btn" data-id="${c.id}">View Timeline</button>
                </div>
            </div>
        `;
    };

    // Notification UI
    const renderNotificationsBadge = () => {
        const notiBadge = document.getElementById('notiBadge');
        if (!notiBadge) return;
        const unreadCount = db.notifications.filter(n => n.userId === currentUser.id && !n.isRead).length;
        if (unreadCount > 0) {
            notiBadge.style.display = 'inline-flex';
            notiBadge.textContent = unreadCount;
        } else {
            notiBadge.style.display = 'none';
        }
    };
    renderNotificationsBadge();

    // --- STUDENT DASHBOARD ---
    if (document.getElementById('complaintFeed')) {
        const renderFeed = () => {
            const feed = document.getElementById('complaintFeed');
            feed.innerHTML = '';

            const filterCat = document.getElementById('filterCat').value;
            const filterStat = document.getElementById('filterStat').value;
            const sortInput = document.getElementById('sortInput').value;
            const q = document.getElementById('searchInput').value.toLowerCase();

            let filtered = db.complaints.filter(c => c.status !== 'Closed'); // Hide closed in main feed

            if (filterCat !== 'All') filtered = filtered.filter(c => c.category === filterCat);
            if (filterStat !== 'All') filtered = filtered.filter(c => c.status === filterStat);
            if (q) filtered = filtered.filter(c => c.title.toLowerCase().includes(q) || c.desc.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));

            if (sortInput === 'Latest') filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            else if (sortInput === 'Most Supported') filtered.sort((a, b) => b.supporters.length - a.supporters.length);

            if (filtered.length === 0) {
                feed.innerHTML = '<div style="text-align:center; padding: 40px; color: var(--text-light);">No issues match your filters.</div>';
                return;
            }

            filtered.forEach(c => {
                const card = document.createElement('div');
                card.className = 'complaint-card';
                card.innerHTML = buildComplaintHTML(c, true);
                feed.appendChild(card);
            });

            bindSupportButtons();
            bindViewDetailsButtons();
        };

        const renderMyComplaints = () => {
            const feed = document.getElementById('myComplaintsFeed');
            if (!feed) return;
            feed.innerHTML = '';
            const myC = db.complaints.filter(c => c.createdBy === currentUser.id);
            if (myC.length === 0) { feed.innerHTML = '<div style="text-align:center; padding: 40px;">No complaints found.</div>'; return; }
            myC.slice().reverse().forEach(c => {
                const card = document.createElement('div');
                card.className = 'complaint-card';
                card.innerHTML = buildComplaintHTML(c, true);
                feed.appendChild(card);
            });
            bindSupportButtons();
            bindViewDetailsButtons();
        };

        const renderNotifications = () => {
            const feed = document.getElementById('notificationsFeed');
            if (!feed) return;
            feed.innerHTML = '';
            const myNots = db.notifications.filter(n => n.userId === currentUser.id).slice().reverse();
            if (myNots.length === 0) { feed.innerHTML = '<div style="text-align:center; padding: 40px;">No notifications.</div>'; return; }
            myNots.forEach(n => {
                const d = document.createElement('div');
                d.className = 'notification-item ' + (n.isRead ? '' : 'unread');
                d.innerHTML = `<div><i class="fa-solid fa-bell" style="color:var(--primary-blue);"></i></div>
                               <div><div style="font-size:13px; color:var(--text-dark);">${n.message}</div>
                               <div style="font-size:11px; color:var(--text-light); margin-top:4px;">${formatDate(n.timestamp)}</div></div>`;
                d.addEventListener('click', () => {
                    n.isRead = true; saveData(); renderNotificationsBadge(); renderNotifications();
                    if (n.message.includes('CMP-')) {
                        const mId = n.message.match(/CMP-\d+-\d+/);
                        if (mId) openModal(mId[0]);
                    }
                });
                feed.appendChild(d);
            });
        };
        window.renderNotifications = renderNotifications; // Globals for tab switching

        renderFeed();
        renderMyComplaints();

        // Filters
        ['searchInput', 'filterCat', 'filterStat', 'sortInput'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', renderFeed);
        });

        // Duplicate Check during typing
        const newTitle = document.getElementById('newTitle');
        if (newTitle) {
            newTitle.addEventListener('input', () => {
                const q = newTitle.value.toLowerCase();
                const simBox = document.getElementById('similarComplaintsBox');
                if (!q || q.length < 4) { simBox.style.display = 'none'; return; }
                const sim = db.complaints.filter(c => c.status !== 'Closed' && c.title.toLowerCase().includes(q));
                if (sim.length > 0) {
                    simBox.style.display = 'block';
                    simBox.innerHTML = `<strong>Similar complaints already exist:</strong><ul style="margin-left:20px; font-weight:600;">${sim.map(c => `<li><a href="#" onclick="openModal('${c.id}')">${c.title}</a> (${c.supporters.length} supports)</li>`).join('')}</ul> You can support an existing complaint instead of creating a duplicate!`;
                } else {
                    simBox.style.display = 'none';
                }
            });
        }

        // Submission
        const newForm = document.getElementById('newComplaintForm');
        if (newForm) {
            newForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newC = {
                    id: 'CMP-' + new Date().getFullYear() + '-' + Math.floor(100 + Math.random() * 900),
                    title: document.getElementById('newTitle').value,
                    category: document.getElementById('newCategory').value,
                    desc: document.getElementById('newDesc').value,
                    location: document.getElementById('newLoc').value,
                    priority: document.getElementById('newPriority').value,
                    createdBy: currentUser.id,
                    creatorName: currentUser.name,
                    createdAt: new Date().toISOString(),
                    status: 'Submitted',
                    supporters: [currentUser.id],
                    comments: [],
                    adminReply: '',
                    assignedTo: null,
                    escalated: false,
                    resolvedAt: null,
                    closedAt: null,
                    statusHistory: [{ status: 'Submitted', timestamp: new Date().toISOString(), note: 'Complaint filed.' }]
                };
                db.complaints.push(newC);
                saveData();
                newForm.reset();
                document.getElementById('similarComplaintsBox').style.display = 'none';
                alert('Complaint Submitted Successfully!');
                renderFeed(); renderMyComplaints();

                // Show community feed tab
                document.querySelector('.sidebar-menu a').click();
            });
        }

        // Action Bindings
        function bindSupportButtons() {
            document.querySelectorAll('.support-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    if (currentUser.role !== 'student') return;
                    e.stopPropagation();
                    const id = e.currentTarget.getAttribute('data-id');
                    const c = db.complaints.find(x => x.id === id);
                    if (c.supporters.includes(currentUser.id)) c.supporters = c.supporters.filter(u => u !== currentUser.id);
                    else c.supporters.push(currentUser.id);
                    saveData();
                    renderFeed(); renderMyComplaints();
                    if (document.querySelector('.modal.active')) openModal(id);
                });
            });
        }
        function bindViewDetailsButtons() {
            document.querySelectorAll('.view-details-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    openModal(e.target.getAttribute('data-id'));
                });
            });
        }

        // --- AUTO ESCALATION DEMO ---
        // Escalate complaints older than 3 days in pending
        db.complaints.forEach(c => {
            if (!c.escalated && !['Resolved', 'Closed'].includes(c.status)) {
                const days = (Date.now() - new Date(c.createdAt).getTime()) / (1000 * 3600 * 24);
                if (days >= 3) {
                    c.escalated = true;
                    // c.statusHistory.push({ status: c.status, timestamp: new Date().toISOString(), note: 'Auto Escalated due to SLA breach' });
                    saveData();
                }
            }
        });
    }

    // --- ADMIN DASHBOARD ---
    if (document.getElementById('adminComplaintsTable')) {
        const updateStats = () => {
            document.getElementById('stat-total').textContent = db.complaints.length;
            document.getElementById('stat-pending').textContent = db.complaints.filter(c => ['Submitted', 'Under Review'].includes(c.status)).length;
            document.getElementById('stat-progress').textContent = db.complaints.filter(c => ['Assigned', 'In Progress', 'Reopened'].includes(c.status)).length;
            document.getElementById('stat-critical').textContent = db.complaints.filter(c => getComputedPriority(c.priority, c.supporters.length) === 'Critical' || c.escalated).length;

            // Render impactful issues
            const impBox = document.getElementById('highImpactList');
            if (impBox) {
                impBox.innerHTML = '';
                const sorted = db.complaints.filter(c => !['Resolved', 'Closed'].includes(c.status)).sort((a, b) => b.supporters.length - a.supporters.length).slice(0, 5);
                sorted.forEach((c, idx) => {
                    impBox.innerHTML += `
                        <div style="display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid #E2E8F0; align-items:center;">
                            <div>
                                <span style="font-weight:600; font-size:13px;">${idx + 1}. ${c.title}</span><br>
                                <span style="font-size:11px; color:var(--text-light);"><i class="fa-solid fa-fire" style="color:#DC2626;"></i> ${c.supporters.length} Supports • ${c.category}</span>
                            </div>
                            <button class="btn-secondary btn-small" onclick="openModal('${c.id}')">View</button>
                        </div>
                    `;
                });
            }
        };

        const loadAdminTable = () => {
            const tb = document.querySelector('#adminComplaintsTable tbody');
            tb.innerHTML = '';

            const q = document.getElementById('adminSearch')?.value.toLowerCase();
            let filtered = db.complaints.slice().reverse();
            if (q) {
                filtered = filtered.filter(c => c.title.toLowerCase().includes(q) || c.id.toLowerCase().includes(q) || c.creatorName.toLowerCase().includes(q));
            }

            filtered.forEach(c => {
                const compPri = getComputedPriority(c.priority, c.supporters.length);
                tb.innerHTML += `
                    <tr>
                        <td style="font-weight:600; font-size:11px;">${c.id}</td>
                        <td style="font-weight:500;">
                            ${c.title}<br>
                            <span style="font-size:10px; font-weight:400; color:var(--text-light);"><i class="fa-solid fa-users"></i> ${c.supporters.length} Affected</span>
                        </td>
                        <td>${c.category}</td>
                        <td><span class="${getBadgeClass(c.status)}">${c.status}</span></td>
                        <td><span class="${getPriorityBadgeClass(compPri)}">${compPri}</span> ${c.escalated ? '<span class="escalated-badge">Escalated</span>' : ''}</td>
                        <td><button class="btn-primary btn-small view-admin-btn" data-id="${c.id}">Manage</button></td>
                    </tr>
                `;
            });

            document.querySelectorAll('.view-admin-btn').forEach(btn => {
                btn.addEventListener('click', e => openModal(e.target.getAttribute('data-id')));
            });
            updateStats();
        };

        window.loadAdminComplaints = loadAdminTable;
        document.getElementById('adminSearch')?.addEventListener('input', loadAdminTable);
        loadAdminTable();
    }


    // --- UNIVERSAL MODAL ---
    window.openModal = function (id) {
        let c = db.complaints.find(x => x.id === id);
        if (!c) return;

        const compPri = getComputedPriority(c.priority, c.supporters.length);
        const modal = document.getElementById('complaintModal');
        let html = `
            <div style="display:flex; justify-content:space-between; margin-bottom:12px;">
                <h3 style="font-size:18px;">${c.title}</h3>
                <span class="${getPriorityBadgeClass(compPri)}">${compPri} Priority</span>
            </div>
            
            <div style="font-size:12px; color:var(--text-light); display:flex; gap:12px; flex-wrap:wrap; margin-bottom:12px;">
                <span><i class="fa-solid fa-fingerprint"></i> ${c.id}</span>
                <span><i class="fa-solid fa-user"></i> ${c.creatorName}</span>
                <span><i class="fa-solid fa-tag"></i> ${c.category}</span>
                <span><i class="fa-solid fa-location-dot"></i> ${c.location}</span>
                ${c.assignedTo ? `<span><i class="fa-solid fa-helmet-safety"></i> ${c.assignedTo}</span>` : ''}
            </div>
            
            <div style="background:#F8FAFC; padding:12px; border-radius:6px; font-size:13px; color:var(--text-dark); margin-bottom:16px;">
                ${c.desc}
            </div>
        `;

        // Timeline Generator
        html += `<h4 style="font-size:13px; margin-bottom:8px;">Status Timeline</h4><div class="timeline">`;
        c.statusHistory.forEach(h => {
            html += `
             <div class="timeline-item">
                 <div class="timeline-status ${h.status === 'Resolved' ? 'text-success' : ''}">${h.status}</div>
                 <div class="timeline-time">${formatDate(h.timestamp)}</div>
                 ${h.note ? `<div class="timeline-note">${h.note}</div>` : ''}
             </div>`;
        });
        html += `</div>`;

        // Student Confirmation Block
        if (currentUser.role === 'student') {
            if (c.status === 'Resolved') {
                html += `
                 <div style="background:#ECFDF5; border:1px solid #10B981; padding:16px; border-radius:8px; margin-top:20px; text-align:center;">
                     <h4 style="color:#065F46; margin-bottom:12px;">Is your issue resolved?</h4>
                     <button class="btn-primary btn-small" id="btnConfirmResolve" style="display:inline-block; margin-right:8px;"><i class="fa-solid fa-check"></i> Yes, Close Complaint</button>
                     <button class="btn-secondary btn-small" id="btnReopen" style="display:inline-block; color:#DC2626; border-color:#DC2626;"><i class="fa-solid fa-xmark"></i> No, Reopen</button>
                 </div>`;
            } else if (c.status === 'Closed') {
                html += `<div style="background:#F1F5F9; padding:12px; border-radius:6px; text-align:center; font-weight:600; color:var(--text-light); margin-top:16px;">This complaint has been closed.</div>`;
            }
        }

        // Admin Management Block
        if (currentUser.role !== 'student') {
            html += `
            <div style="background:#F1F5F9; padding:16px; border-radius:8px; margin-top:20px;">
                <h4 style="font-size:14px; margin-bottom:12px;">Admin Controls</h4>
                <div class="form-row" style="margin-bottom:12px;">
                    <div class="form-group half">
                        <label>Update Status</label>
                        <select id="admStatus">
                            <option value="Submitted">Submitted</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                        </select>
                    </div>
                    <div class="form-group half">
                        <label>Assign Department</label>
                        <select id="admAssign">
                            <option value="">Unassigned</option>
                            <option value="IT Department">IT Department</option>
                            <option value="Maintenance">Maintenance</option>
                            <option value="Transport Team">Transport Team</option>
                            <option value="Hostel Admin">Hostel Admin</option>
                            <option value="Department HOD">Department HOD</option>
                        </select>
                    </div>
                </div>
                <div class="form-group" style="margin-bottom:12px;">
                    <label>Official Response / Update Note</label>
                    <textarea id="admReply" placeholder="Enter status update...">${c.adminReply}</textarea>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center;">
                    <label style="display:flex; align-items:center; gap:8px; cursor:pointer;"><input type="checkbox" id="admEscalate" ${c.escalated ? 'checked' : ''}> Escalate Issue</label>
                    <button class="btn-primary" id="btnUpdateAdmin" style="width:auto;">Update Complaint</button>
                </div>
            </div>`;
        }

        // Discussion section
        html += `
        <div class="comments-section" style="margin-top:20px; border-top:1px solid var(--border-color); padding-top:16px;">
            <h4 style="font-size:14px; margin-bottom:12px;">Discussion</h4>
            <div id="modalComments" style="max-height:150px; overflow-y:auto; margin-bottom:12px;">
                ${c.comments.length === 0 ? '<span style="font-size:12px; color:var(--text-light);">No comments yet.</span>' : ''}
                ${c.comments.map(cm => `
                    <div class="comment-item">
                        <div class="comment-item-header"><strong>${cm.name}</strong> <span>${cm.date}</span></div>
                        <div class="comment-item-text">${cm.text}</div>
                    </div>`).join('')}
            </div>
            ${c.status !== 'Closed' ? `
            <div style="display:flex; gap:8px;">
                <input type="text" id="comText" placeholder="Add a comment..." style="flex:1;">
                <button class="btn-secondary" id="btnPostCom" style="width:auto;">Post</button>
            </div>` : ''}
        </div>
        `;

        document.getElementById('modalDetails').innerHTML = html;
        modal.classList.add('active');

        // Binders for Student Confirmation
        document.getElementById('btnConfirmResolve')?.addEventListener('click', () => {
            c.status = 'Closed';
            c.closedAt = new Date().toISOString();
            c.statusHistory.push({ status: 'Closed', timestamp: c.closedAt, note: 'Solution accepted by student.' });
            addNotification(c.createdBy, `Your complaint ${c.id} has been safely Closed.`);
            saveData(); openModal(id); if (window.loadAdminComplaints) window.loadAdminComplaints(); else document.getElementById('searchInput')?.dispatchEvent(new Event('input'));
        });
        document.getElementById('btnReopen')?.addEventListener('click', () => {
            c.status = 'Reopened';
            c.statusHistory.push({ status: 'Reopened', timestamp: new Date().toISOString(), note: 'Student rejected resolution.' });
            addNotification(c.createdBy, `Your complaint ${c.id} was reopened.`);
            saveData(); openModal(id); if (window.loadAdminComplaints) window.loadAdminComplaints(); else document.getElementById('searchInput')?.dispatchEvent(new Event('input'));
        });

        // Binders for Admin Update
        if (currentUser.role !== 'student') {
            document.getElementById('admStatus').value = c.status;
            document.getElementById('admAssign').value = c.assignedTo || '';
            document.getElementById('btnUpdateAdmin').addEventListener('click', () => {
                const ns = document.getElementById('admStatus').value;
                const na = document.getElementById('admAssign').value;
                const nr = document.getElementById('admReply').value;
                const ne = document.getElementById('admEscalate').checked;

                let changed = false;
                if (ns !== c.status) {
                    c.status = ns; changed = true;
                    if (ns === 'Resolved') c.resolvedAt = new Date().toISOString();
                    c.statusHistory.push({ status: ns, timestamp: new Date().toISOString(), note: `Status officially updated to ${ns}.` });
                    addNotification(c.createdBy, `Complaint ${c.id} is now ${ns}.`);
                }
                if (na !== c.assignedTo) {
                    c.assignedTo = na; c.assignedAt = new Date().toISOString(); changed = true;
                    c.statusHistory.push({ status: c.status, timestamp: new Date().toISOString(), note: `Forwarded to ${na}.` });
                    addNotification(c.createdBy, `Complaint ${c.id} assigned to ${na}.`);
                }
                if (nr !== c.adminReply) {
                    c.adminReply = nr; changed = true;
                    c.statusHistory.push({ status: c.status, timestamp: new Date().toISOString(), note: `Admin Reply: ${nr}` });
                    addNotification(c.createdBy, `New official update on ${c.id}.`);
                }
                if (ne !== c.escalated) {
                    c.escalated = ne; changed = true;
                    if (ne) c.statusHistory.push({ status: c.status, timestamp: new Date().toISOString(), note: `Manually Escalated.` });
                }

                if (changed) { saveData(); alert('Updated successfully.'); }
                openModal(id); window.loadAdminComplaints();
            });
        }

        // Binder for Comments
        document.getElementById('btnPostCom')?.addEventListener('click', () => {
            const txt = document.getElementById('comText').value.trim();
            if (!txt) return;
            c.comments.push({ userId: currentUser.id, name: currentUser.name, text: txt, date: new Date().toLocaleString() });
            saveData(); openModal(id);
        });
    };

    document.getElementById('closeModal')?.addEventListener('click', () => {
        document.getElementById('complaintModal').classList.remove('active');
    });
});
