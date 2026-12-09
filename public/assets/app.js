layui.use(['table', 'form', 'layer', 'element'], function () {
    var table = layui.table
    var form = layui.form
    var layer = layui.layer
    var element = layui.element
    var $ = layui.$

    var API = {
        menus: '/api/menus',
        dashboard: '/api/dashboard',
        profile: '/api/profile',
        password: '/api/profile/password',
        session: '/api/auth/session',
        login: '/api/auth/login',
        logout: '/api/auth/logout',
        users: '/api/users',
        user: function (id) {
            return '/api/users/' + id
        },
        userStatus: function (id) {
            return '/api/users/' + id + '/status'
        },
        userBatchDelete: '/api/users/batch-delete',
        userOptions: '/api/users/options',
        roles: '/api/roles',
        rolePermissions: function (id) {
            return '/api/roles/' + id + '/permissions'
        },
        logs: '/api/logs',
        logActions: '/api/logs/actions',
        settings: '/api/settings'
    }

    var VIEW_TITLES = {
        workbench: '工作台',
        users: '用户管理',
        roles: '角色权限',
        logs: '操作日志',
        settings: '系统设置',
        profile: '个人中心'
    }

    var state = {
        options: { departments: [], roles: [], statuses: [] },
        profile: null,
        settings: null,
        settingsDefaults: null,
        roleData: null,
        activeView: 'workbench',
        editingUserId: null,
        userTable: null,
        logTable: null,
        userLayerIndex: null,
        loginLayerIndex: null
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
        })
    }

    async function request(url, options) {
        try {
            var res = await fetch(
                url,
                Object.assign(
                    {
                        headers: { 'Content-Type': 'application/json' }
                    },
                    options || {}
                )
            )
            var text = await res.text()
            try {
                return JSON.parse(text)
            } catch (e) {
                return { code: res.status, msg: '服务端返回了非 JSON 数据', data: null }
            }
        } catch (e) {
            return { code: -1, msg: '网络异常，请稍后重试', data: null }
        }
    }

    function showError(res) {
        layer.msg(res.msg || '操作失败', { icon: 2 })
    }

    function actionClass(action) {
        var map = {
            create: 'layui-bg-blue',
            update: 'layui-bg-cyan',
            status: 'layui-bg-orange',
            delete: 'layui-bg-red',
            role: 'layui-bg-green',
            settings: 'layui-bg-green',
            profile: 'layui-bg-cyan',
            password: 'layui-bg-orange',
            login: 'layui-bg-green',
            logout: 'layui-bg-gray',
            system: 'layui-bg-black'
        }
        return map[action] || 'layui-bg-gray'
    }

    /* ---------------- 动态菜单与视图切换 ---------------- */
    function renderMenus(menus) {
        var topHtml = menus.top
            .map(function (item) {
                return (
                    '<li class="layui-nav-item" data-menu-view="' +
                    escapeHtml(item.view) +
                    '"><a href="javascript:;">' +
                    escapeHtml(item.title) +
                    '</a></li>'
                )
            })
            .join('')
        $('#topMenu').html(topHtml)

        var sideHtml = menus.side
            .map(function (group) {
                var children = group.children
                    .map(function (item) {
                        if (item.url) {
                            return (
                                '<dd><a href="' +
                                escapeHtml(item.url) +
                                '" target="_blank"><i class="layui-icon ' +
                                escapeHtml(item.icon) +
                                '"></i> ' +
                                escapeHtml(item.title) +
                                '</a></dd>'
                            )
                        }
                        return (
                            '<dd data-menu-view="' +
                            escapeHtml(item.view) +
                            '"><a href="javascript:;"><i class="layui-icon ' +
                            escapeHtml(item.icon) +
                            '"></i> ' +
                            escapeHtml(item.title) +
                            '</a></dd>'
                        )
                    })
                    .join('')
                return (
                    '<li class="layui-nav-item layui-nav-itemed">' +
                    '<a href="javascript:;"><i class="layui-icon ' +
                    escapeHtml(group.icon) +
                    '"></i> ' +
                    escapeHtml(group.title) +
                    '</a>' +
                    '<dl class="layui-nav-child">' +
                    children +
                    '</dl></li>'
                )
            })
            .join('')
        $('#sideMenu').html(sideHtml)
        element.render('nav')
    }

    function setActiveMenu(view) {
        $('[data-menu-view]').removeClass('layui-this')
        $('[data-menu-view="' + view + '"]').addClass('layui-this')
    }

    function applyDocumentTitle() {
        var siteName = state.settings ? state.settings.siteName : 'Hono · Layui Admin'
        document.title = siteName + ' · ' + (VIEW_TITLES[state.activeView] || '工作台')
    }

    function switchView(view) {
        var target = view || 'workbench'
        if (!$('.view[data-view="' + target + '"]').length) target = 'workbench'

        state.activeView = target
        $('.view').each(function () {
            var el = $(this)
            if (el.attr('data-view') === target) {
                el.removeAttr('hidden')
            } else {
                el.attr('hidden', 'hidden')
            }
        })
        setActiveMenu(target)
        if (location.hash !== '#' + target) {
            history.replaceState(null, '', '#' + target)
        }
        applyDocumentTitle()

        if (target === 'workbench') {
            loadDashboard()
        } else if (target === 'users') {
            if (!state.userTable) {
                initUserTable()
            } else {
                state.userTable.resize()
            }
        } else if (target === 'roles') {
            loadRoles()
        } else if (target === 'logs') {
            if (!state.logTable) {
                initLogTable()
            } else {
                state.logTable.reload()
                state.logTable.resize()
            }
        } else if (target === 'settings') {
            loadSettings()
        } else if (target === 'profile') {
            loadProfile()
        }
    }

    window.addEventListener('hashchange', function () {
        var view = location.hash.replace('#', '') || 'workbench'
        if (view !== state.activeView) switchView(view)
    })

    $(document).on('click', '[data-menu-view]', function (event) {
        event.preventDefault()
        var view = $(this).attr('data-menu-view')
        if (view) switchView(view)
    })

    $('#appLogo').on('click', function () {
        switchView('workbench')
    })

    /* ---------------- 工作台 ---------------- */
    function renderStatCards(stats) {
        var cards = [
            {
                label: '用户总数',
                value: stats.total,
                icon: 'layui-icon-user',
                color: 'blue',
                hint: '今日新增 ' + stats.todayNew + ' 人',
                status: ''
            },
            {
                label: '启用账号',
                value: stats.enabled,
                icon: 'layui-icon-ok-circle',
                color: 'green',
                hint: '点击查看启用用户',
                status: '1'
            },
            {
                label: '禁用账号',
                value: stats.disabled,
                icon: 'layui-icon-close-fill',
                color: 'red',
                hint: '点击查看禁用用户',
                status: '0'
            },
            {
                label: '平均评分',
                value: stats.avgScore,
                icon: 'layui-icon-rate-solid',
                color: 'orange',
                hint: '共 ' + stats.departments.length + ' 个部门',
                status: null
            }
        ]

        $('#statCards').html(
            cards
                .map(function (card) {
                    var clickable = card.status !== null
                    var attrs = clickable
                        ? ' data-card-view="users" data-card-status="' + card.status + '"'
                        : ''
                    return (
                        '<div class="layui-col-xs6 layui-col-sm3">' +
                        '<div class="stat-card stat-' +
                        card.color +
                        (clickable ? ' stat-clickable' : '') +
                        '"' +
                        attrs +
                        '>' +
                        '<div class="stat-icon"><i class="layui-icon ' +
                        card.icon +
                        '"></i></div>' +
                        '<div>' +
                        '<div class="stat-value">' +
                        card.value +
                        '</div>' +
                        '<div class="stat-label">' +
                        card.label +
                        '</div>' +
                        '<div class="stat-hint">' +
                        card.hint +
                        '</div>' +
                        '</div></div></div>'
                    )
                })
                .join('')
        )
    }

    function renderDeptChart(departments) {
        if (!departments || !departments.length) {
            $('#deptChart').html('<div class="empty-tip">暂无部门数据</div>')
            return
        }
        var max = Math.max.apply(
            null,
            departments
                .map(function (item) {
                    return item.count
                })
                .concat([1])
        )
        $('#deptChart').html(
            departments
                .map(function (item) {
                    var width = ((item.count / max) * 100).toFixed(1)
                    return (
                        '<div class="dept-item">' +
                        '<span class="dept-name">' +
                        escapeHtml(item.name) +
                        '</span>' +
                        '<div class="dept-bar"><i style="width:' +
                        width +
                        '%"></i></div>' +
                        '<span class="dept-count">' +
                        item.count +
                        '</span>' +
                        '</div>'
                    )
                })
                .join('')
        )
    }

    function renderTrend(trend) {
        var max = 1
        trend.forEach(function (item) {
            if (item.count > max) max = item.count
        })
        $('#trendChart').html(
            trend
                .map(function (item) {
                    var height = Math.max(4, Math.round((item.count / max) * 100))
                    return (
                        '<div class="trend-item">' +
                        '<span class="trend-count">' +
                        item.count +
                        '</span>' +
                        '<div class="trend-bar"><i style="height:' +
                        height +
                        '%"></i></div>' +
                        '<span class="trend-date">' +
                        escapeHtml(item.date) +
                        '</span>' +
                        '</div>'
                    )
                })
                .join('')
        )
    }

    function renderRecentLogs(logs) {
        if (!logs || !logs.length) {
            $('#recentLogs').html('<div class="empty-tip">暂无操作记录</div>')
            return
        }
        $('#recentLogs').html(
            '<ul class="timeline">' +
                logs
                    .map(function (log) {
                        return (
                            '<li class="timeline-item">' +
                            '<span class="layui-badge ' +
                            actionClass(log.action) +
                            '">' +
                            escapeHtml(log.actionText) +
                            '</span>' +
                            '<div class="timeline-main">' +
                            '<div class="timeline-detail">' +
                            escapeHtml(log.detail) +
                            '</div>' +
                            '<div class="timeline-meta">' +
                            escapeHtml(log.operator) +
                            ' · ' +
                            escapeHtml(log.createTime) +
                            '</div></div></li>'
                        )
                    })
                    .join('') +
                '</ul>'
        )
    }

    async function loadDashboard() {
        var res = await request(API.dashboard)
        if (res.code !== 200) return showError(res)
        renderStatCards(res.data.stats)
        renderDeptChart(res.data.stats.departments)
        renderTrend(res.data.trend)
        renderRecentLogs(res.data.recentLogs)
    }

    $(document).on('click', '.stat-card[data-card-view]', function () {
        var status = $(this).attr('data-card-status') || ''
        switchView('users')
        $('#searchStatus').val(status)
        form.render('select')
        if (state.userTable) {
            state.userTable.reload({
                where: { keyword: '', department: '', status: status },
                page: { curr: 1 }
            })
        }
    })

    $('#quickAddUser').on('click', function () {
        openUserForm(null)
    })

    /* ---------------- 下拉选项与用户表格 ---------------- */
    function renderSearchSelects() {
        var deptOptions = state.options.departments
            .map(function (item) {
                return '<option value="' + escapeHtml(item) + '">' + escapeHtml(item) + '</option>'
            })
            .join('')
        var statusOptions = state.options.statuses
            .map(function (item) {
                return '<option value="' + item.value + '">' + escapeHtml(item.label) + '</option>'
            })
            .join('')

        $('#searchDepartment').html('<option value="">全部部门</option>' + deptOptions)
        $('#searchStatus').html('<option value="">全部状态</option>' + statusOptions)
        form.render('select')
    }

    async function loadOptions() {
        var res = await request(API.userOptions)
        if (res.code !== 200) return showError(res)
        state.options = res.data
        renderSearchSelects()
    }

    function userCell(d) {
        var colors = ['blue', 'green', 'orange', 'purple', 'cyan']
        var color = colors[Number(d.id) % colors.length]
        var initial = escapeHtml(String(d.name || '?').slice(0, 1))
        return (
            '<span class="user-cell"><span class="avatar bg-' +
            color +
            '">' +
            initial +
            '</span>' +
            '<span class="user-name">' +
            escapeHtml(d.name) +
            '</span></span>'
        )
    }

    function scoreCell(d) {
        var cls = d.score >= 85 ? 'score-high' : d.score >= 65 ? 'score-mid' : 'score-low'
        return '<span class="score-text ' + cls + '">' + d.score + '</span>'
    }

    function statusCell(d) {
        return d.status === 1
            ? '<span class="layui-badge layui-bg-green">启用</span>'
            : '<span class="layui-badge layui-bg-gray">禁用</span>'
    }

    function initUserTable() {
        state.userTable = table.render({
            elem: '#userTable',
            url: API.users,
            method: 'get',
            toolbar: '#tableToolbar',
            defaultToolbar: ['filter', 'exports', 'print'],
            autoSort: false,
            initSort: { field: 'createTime', order: 'desc' },
            page: {
                layout: ['prev', 'page', 'next', 'skip', 'count', 'limit'],
                groups: 5
            },
            limit: state.settings ? state.settings.defaultPageSize : 10,
            limits: [10, 20, 50, 100],
            text: { none: '暂无数据，点击「新增用户」创建一条' },
            parseData: function (res) {
                return {
                    code: res.code === 200 ? 0 : res.code || 500,
                    msg: res.msg || '',
                    count: res.data ? res.data.total : 0,
                    data: res.data ? res.data.list : []
                }
            },
            cols: [
                [
                    { type: 'checkbox', fixed: 'left', width: 50 },
                    { field: 'id', title: 'ID', width: 70, sort: true, fixed: 'left' },
                    { field: 'name', title: '用户', width: 150, templet: userCell },
                    { field: 'email', title: '邮箱', minWidth: 200 },
                    { field: 'phone', title: '手机号', width: 130 },
                    {
                        field: 'department',
                        title: '部门',
                        width: 100,
                        templet: function (d) {
                            return (
                                '<span class="layui-badge layui-bg-blue">' +
                                escapeHtml(d.department) +
                                '</span>'
                            )
                        }
                    },
                    {
                        field: 'role',
                        title: '角色',
                        width: 110,
                        templet: function (d) {
                            return (
                                '<span class="layui-badge layui-bg-cyan">' +
                                escapeHtml(d.role) +
                                '</span>'
                            )
                        }
                    },
                    { field: 'score', title: '评分', width: 95, sort: true, templet: scoreCell },
                    { field: 'status', title: '状态', width: 90, templet: statusCell },
                    { field: 'createTime', title: '创建时间', width: 175, sort: true },
                    { title: '操作', width: 185, toolbar: '#rowToolbar', fixed: 'right' }
                ]
            ]
        })
    }

    function refreshUserViews() {
        if (state.userTable) state.userTable.reload()
        if (state.activeView === 'workbench') loadDashboard()
        if (state.activeView === 'logs' && state.logTable) state.logTable.reload()
        if (state.activeView === 'roles') loadRoles()
    }

    /* ---------------- 新增 / 编辑用户 ---------------- */
    function openUserForm(row) {
        var isEdit = !!row
        state.editingUserId = isEdit ? row.id : null

        layer.open({
            type: 1,
            title: isEdit ? '编辑用户' : '新增用户',
            area: '600px',
            shadeClose: false,
            content: $('#userFormTpl').html(),
            btn: ['保存', '取消'],
            success: function (layero, index) {
                state.userLayerIndex = index

                var deptOptions = state.options.departments
                    .map(function (item) {
                        return (
                            '<option value="' +
                            escapeHtml(item) +
                            '">' +
                            escapeHtml(item) +
                            '</option>'
                        )
                    })
                    .join('')
                var roleOptions = state.options.roles
                    .map(function (item) {
                        return (
                            '<option value="' +
                            escapeHtml(item) +
                            '">' +
                            escapeHtml(item) +
                            '</option>'
                        )
                    })
                    .join('')

                layero.find('select[name="department"]').html(deptOptions)
                layero.find('select[name="role"]').html(roleOptions)
                form.render(null, 'userForm')

                if (isEdit) {
                    form.val('userForm', {
                        name: row.name,
                        email: row.email,
                        phone: row.phone,
                        department: row.department,
                        role: row.role,
                        status: String(row.status),
                        score: row.score
                    })
                    form.render(null, 'userForm')
                }
            },
            yes: function (index, layero) {
                layero.find('button[lay-submit]').trigger('click')
            }
        })
    }

    form.on('submit(saveUser)', function (data) {
        var isEdit = state.editingUserId !== null
        var payload = {
            name: (data.field.name || '').trim(),
            email: (data.field.email || '').trim(),
            phone: (data.field.phone || '').trim(),
            department: data.field.department,
            role: data.field.role,
            status: Number(data.field.status),
            score: Number(data.field.score || 0)
        }

        submitUser(payload, isEdit)
        return false
    })

    async function submitUser(payload, isEdit) {
        var loading = layer.msg('保存中...', { icon: 16, time: 0, shade: 0.1 })
        var res = await request(isEdit ? API.user(state.editingUserId) : API.users, {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(payload)
        })
        layer.close(loading)

        if (res.code !== 200) return showError(res)

        layer.close(state.userLayerIndex)
        layer.msg(isEdit ? '更新成功' : '新增成功', { icon: 1 })
        refreshUserViews()
    }

    /* ---------------- 删除 / 状态切换 ---------------- */
    function removeUser(row) {
        layer.confirm(
            '确定删除用户「' + escapeHtml(row.name) + '」吗？删除后不可恢复。',
            {
                icon: 3,
                title: '删除确认'
            },
            async function (index) {
                var res = await request(API.user(row.id), { method: 'DELETE' })
                layer.close(index)
                if (res.code === 200) {
                    layer.msg('删除成功', { icon: 1 })
                    refreshUserViews()
                } else {
                    showError(res)
                }
            }
        )
    }

    function batchRemove() {
        var checked = table.checkStatus('userTable').data
        if (!checked.length) {
            return layer.msg('请先勾选要删除的用户', { icon: 0 })
        }

        layer.confirm(
            '确定删除选中的 ' + checked.length + ' 位用户吗？删除后不可恢复。',
            {
                icon: 3,
                title: '批量删除'
            },
            async function (index) {
                var res = await request(API.userBatchDelete, {
                    method: 'POST',
                    body: JSON.stringify({
                        ids: checked.map(function (item) {
                            return item.id
                        })
                    })
                })
                layer.close(index)
                if (res.code === 200) {
                    layer.msg(res.msg || '删除成功', { icon: 1 })
                    refreshUserViews()
                } else {
                    showError(res)
                }
            }
        )
    }

    function toggleStatus(row) {
        var next = row.status === 1 ? 0 : 1
        var action = next === 1 ? '启用' : '禁用'

        layer.confirm(
            '确定' + action + '用户「' + escapeHtml(row.name) + '」吗？',
            {
                icon: 3,
                title: '状态变更'
            },
            async function (index) {
                var res = await request(API.userStatus(row.id), {
                    method: 'PATCH',
                    body: JSON.stringify({ status: next })
                })
                layer.close(index)
                if (res.code === 200) {
                    layer.msg(res.msg || '操作成功', { icon: 1 })
                    refreshUserViews()
                } else {
                    showError(res)
                }
            }
        )
    }

    /* ---------------- 角色权限 ---------------- */
    function renderRoleCards() {
        var data = state.roleData
        if (!data) return

        var labels = {}
        data.permissionGroups.forEach(function (group) {
            group.items.forEach(function (item) {
                labels[item.key] = item.label
            })
        })

        $('#roleCards').html(
            data.roles
                .map(function (role) {
                    var tags = role.permissions.length
                        ? role.permissions
                              .map(function (key) {
                                  return (
                                      '<span class="perm-tag">' +
                                      escapeHtml(labels[key] || key) +
                                      '</span>'
                                  )
                              })
                              .join('')
                        : '<span class="perm-tag perm-empty">暂无权限</span>'
                    return (
                        '<div class="role-card">' +
                        '<div class="role-head">' +
                        '<span class="role-icon"><i class="layui-icon layui-icon-user"></i></span>' +
                        '<div class="role-info">' +
                        '<div class="role-name">' +
                        escapeHtml(role.name) +
                        '</div>' +
                        '<div class="role-desc">' +
                        escapeHtml(role.description) +
                        '</div></div>' +
                        '<span class="layui-badge layui-bg-blue">' +
                        role.userCount +
                        ' 人</span>' +
                        '</div>' +
                        '<div class="role-perms">' +
                        tags +
                        '</div>' +
                        '<div class="role-actions">' +
                        '<button type="button" class="layui-btn layui-btn-sm" data-role-id="' +
                        role.id +
                        '">配置权限</button>' +
                        '</div></div>'
                    )
                })
                .join('')
        )
    }

    async function loadRoles() {
        var res = await request(API.roles)
        if (res.code !== 200) return showError(res)
        state.roleData = res.data
        renderRoleCards()
    }

    function openRoleForm(role) {
        if (!state.roleData) return

        var html = state.roleData.permissionGroups
            .map(function (group) {
                var items = group.items
                    .map(function (item) {
                        var checked = role.permissions.indexOf(item.key) >= 0 ? ' checked' : ''
                        return (
                            '<input type="checkbox" name="permissions" value="' +
                            escapeHtml(item.key) +
                            '" title="' +
                            escapeHtml(item.label) +
                            '" lay-skin="primary"' +
                            checked +
                            '>'
                        )
                    })
                    .join('')
                return (
                    '<div class="perm-group">' +
                    '<div class="perm-group-title">' +
                    escapeHtml(group.group) +
                    '</div>' +
                    '<div class="perm-items">' +
                    items +
                    '</div></div>'
                )
            })
            .join('')

        layer.open({
            type: 1,
            title: '配置权限 · ' + role.name,
            area: ['620px', 'auto'],
            content:
                '<div class="layui-form role-form" lay-filter="roleForm">' +
                '<div class="role-form-head">' +
                '<span class="layui-badge layui-bg-blue">' +
                escapeHtml(role.name) +
                '</span>' +
                '<span class="role-desc">' +
                escapeHtml(role.description) +
                '</span></div>' +
                html +
                '</div>',
            btn: ['保存', '取消'],
            success: function () {
                form.render('checkbox', 'roleForm')
            },
            yes: function (index, layero) {
                var permissions = []
                layero.find('input[name="permissions"]:checked').each(function () {
                    permissions.push($(this).val())
                })
                saveRolePermissions(index, role, permissions)
            }
        })
    }

    async function saveRolePermissions(index, role, permissions) {
        var res = await request(API.rolePermissions(role.id), {
            method: 'PUT',
            body: JSON.stringify({ permissions: permissions })
        })
        if (res.code !== 200) return showError(res)

        layer.close(index)
        layer.msg('角色权限已保存', { icon: 1 })
        loadRoles()
        if (state.activeView === 'logs' && state.logTable) state.logTable.reload()
    }

    $(document).on('click', '[data-role-id]', function () {
        var id = Number($(this).attr('data-role-id'))
        if (!state.roleData) return
        var role = state.roleData.roles.find(function (item) {
            return item.id === id
        })
        if (role) openRoleForm(role)
    })

    /* ---------------- 操作日志 ---------------- */
    function initLogTable() {
        state.logTable = table.render({
            elem: '#logTable',
            url: API.logs,
            method: 'get',
            defaultToolbar: ['filter', 'exports', 'print'],
            page: {
                layout: ['prev', 'page', 'next', 'skip', 'count', 'limit'],
                groups: 5
            },
            limit: 10,
            limits: [10, 20, 50],
            text: { none: '暂无操作日志' },
            parseData: function (res) {
                return {
                    code: res.code === 200 ? 0 : res.code || 500,
                    msg: res.msg || '',
                    count: res.data ? res.data.total : 0,
                    data: res.data ? res.data.list : []
                }
            },
            cols: [
                [
                    { field: 'createTime', title: '时间', width: 175 },
                    {
                        field: 'actionText',
                        title: '类型',
                        width: 110,
                        templet: function (d) {
                            return (
                                '<span class="layui-badge ' +
                                actionClass(d.action) +
                                '">' +
                                escapeHtml(d.actionText) +
                                '</span>'
                            )
                        }
                    },
                    { field: 'operator', title: '操作人', width: 120 },
                    { field: 'target', title: '对象', width: 160 },
                    { field: 'detail', title: '详情', minWidth: 240 },
                    { field: 'ip', title: 'IP', width: 130 }
                ]
            ]
        })
    }

    async function loadLogActions() {
        var res = await request(API.logActions)
        if (res.code !== 200) return showError(res)
        var options = res.data
            .map(function (item) {
                return (
                    '<option value="' +
                    escapeHtml(item.value) +
                    '">' +
                    escapeHtml(item.label) +
                    '</option>'
                )
            })
            .join('')
        $('#logAction').html('<option value="">全部类型</option>' + options)
        form.render('select')
    }

    /* ---------------- 系统设置 ---------------- */
    function applySettings(settings) {
        state.settings = settings
        $('#logoText').text(settings.siteName)
        $('#appFooter').text(settings.footerText)
        applyDocumentTitle()
    }

    function fillSettingsForm(settings) {
        form.val('settingsForm', {
            siteName: settings.siteName,
            defaultPageSize: String(settings.defaultPageSize),
            noticeEmail: settings.noticeEmail,
            footerText: settings.footerText
        })
        $('form[lay-filter="settingsForm"] input[name="enableRegister"]').prop(
            'checked',
            !!settings.enableRegister
        )
        $('form[lay-filter="settingsForm"] input[name="maintenanceMode"]').prop(
            'checked',
            !!settings.maintenanceMode
        )
        form.render(null, 'settingsForm')
    }

    async function loadSettings() {
        var res = await request(API.settings)
        if (res.code !== 200) return showError(res)
        state.settingsDefaults = res.data.defaults
        applySettings(res.data.settings)
        fillSettingsForm(res.data.settings)
    }

    // Layui switch 的渲染层与隐藏 input 偶尔不同步，点击后手动对齐
    $(document).on('click', '.switch-row .layui-form-switch', function () {
        var $switch = $(this)
        $switch.prev('input[name]').prop('checked', $switch.hasClass('layui-form-onswitch'))
    })

    form.on('submit(saveSettings)', function (data) {
        saveSettings(data.field)
        return false
    })

    async function saveSettings(field) {
        var formEl = $('form[lay-filter="settingsForm"]')
        var payload = {
            siteName: (field.siteName || '').trim(),
            defaultPageSize: Number(field.defaultPageSize),
            enableRegister: formEl.find('input[name="enableRegister"]').prop('checked'),
            maintenanceMode: formEl.find('input[name="maintenanceMode"]').prop('checked'),
            noticeEmail: (field.noticeEmail || '').trim(),
            footerText: (field.footerText || '').trim()
        }
        var res = await request(API.settings, {
            method: 'PUT',
            body: JSON.stringify(payload)
        })
        if (res.code !== 200) return showError(res)

        applySettings(res.data)
        layer.msg('设置已保存', { icon: 1 })
        if (state.userTable) {
            state.userTable.reload({ page: { curr: 1, limit: res.data.defaultPageSize } })
        }
        if (state.activeView === 'logs' && state.logTable) state.logTable.reload()
    }

    $('#resetSettings').on('click', function () {
        if (!state.settingsDefaults) return
        fillSettingsForm(state.settingsDefaults)
        layer.msg('已恢复默认值，点击保存后生效', { icon: 0 })
    })

    /* ---------------- 个人中心 ---------------- */
    function renderProfile(profile) {
        state.profile = profile
        var displayName = profile.name || profile.username || '未命名用户'
        $('#headerUserName').text(displayName)
        $('#headerAvatar').text(String(displayName).slice(0, 1))
        $('#profileAvatar').text(String(displayName).slice(0, 1))
        $('#profileName').text(displayName)
        $('#profileRole').text((profile.role || '') + ' · ' + (profile.department || ''))
        $('#profileBio').text(profile.bio || '这个人很懒，什么都没留下。')
        $('#profileMeta').html(
            '<li><i class="layui-icon layui-icon-username"></i>账号：' +
                escapeHtml(profile.username) +
                '</li>' +
                '<li><i class="layui-icon layui-icon-email"></i>邮箱：' +
                escapeHtml(profile.email) +
                '</li>' +
                '<li><i class="layui-icon layui-icon-cellphone"></i>手机：' +
                escapeHtml(profile.phone) +
                '</li>' +
                '<li><i class="layui-icon layui-icon-date"></i>加入时间：' +
                escapeHtml(profile.joinTime) +
                '</li>' +
                '<li><i class="layui-icon layui-icon-log"></i>最近登录：' +
                escapeHtml(profile.lastLogin) +
                '</li>'
        )
        form.val('profileForm', {
            name: profile.name,
            email: profile.email,
            phone: profile.phone,
            bio: profile.bio || ''
        })
        form.render(null, 'profileForm')
    }

    async function loadProfile() {
        var res = await request(API.profile)
        if (res.code !== 200) return showError(res)
        renderProfile(res.data)
    }

    form.on('submit(saveProfile)', function (data) {
        saveProfile(data.field)
        return false
    })

    async function saveProfile(field) {
        var payload = {
            name: (field.name || '').trim(),
            email: (field.email || '').trim(),
            phone: (field.phone || '').trim(),
            bio: (field.bio || '').trim()
        }
        var res = await request(API.profile, {
            method: 'PUT',
            body: JSON.stringify(payload)
        })
        if (res.code !== 200) return showError(res)

        renderProfile(res.data)
        layer.msg('个人资料已更新', { icon: 1 })
        if (state.activeView === 'logs' && state.logTable) state.logTable.reload()
    }

    form.on('submit(savePassword)', function (data) {
        savePassword(data.field)
        return false
    })

    async function savePassword(field) {
        if (field.newPassword !== field.confirmPassword) {
            return layer.msg('两次输入的新密码不一致', { icon: 2 })
        }
        if ((field.newPassword || '').length < 6) {
            return layer.msg('新密码至少 6 位', { icon: 2 })
        }

        var res = await request(API.password, {
            method: 'PUT',
            body: JSON.stringify({
                oldPassword: field.oldPassword,
                newPassword: field.newPassword
            })
        })
        if (res.code !== 200) return showError(res)

        $('form[lay-filter="passwordForm"]')[0].reset()
        form.render(null, 'passwordForm')
        layer.msg('密码修改成功，请使用新密码登录', { icon: 1 })
        if (state.activeView === 'logs' && state.logTable) state.logTable.reload()
    }

    /* ---------------- 登录 / 退出 ---------------- */
    function openLoginModal() {
        layer.open({
            type: 1,
            title: '登录',
            area: ['400px', 'auto'],
            closeBtn: 0,
            shadeClose: false,
            content: $('#loginTpl').html(),
            btn: ['登录'],
            success: function (layero, index) {
                state.loginLayerIndex = index
                form.render(null, 'loginForm')
                layero.find('input[name="password"]').val('')
            },
            yes: function (index, layero) {
                layero.find('button[lay-submit]').trigger('click')
            }
        })
    }

    form.on('submit(loginSubmit)', function (data) {
        submitLogin(data.field)
        return false
    })

    async function submitLogin(field) {
        var res = await request(API.login, {
            method: 'POST',
            body: JSON.stringify({ username: field.username, password: field.password })
        })
        if (res.code !== 200) return showError(res)

        layer.close(state.loginLayerIndex)
        renderProfile(res.data)
        layer.msg('欢迎回来，' + res.data.name, { icon: 1 })
        switchView(state.activeView || 'workbench')
    }

    $('#logoutBtn').on('click', function () {
        layer.confirm(
            '确定退出当前账号吗？',
            {
                icon: 3,
                title: '退出登录'
            },
            async function (index) {
                var res = await request(API.logout, { method: 'POST' })
                layer.close(index)
                if (res.code !== 200) return showError(res)
                openLoginModal()
            }
        )
    })

    /* ---------------- 事件绑定 ---------------- */
    table.on('toolbar(userTable)', function (obj) {
        if (obj.event === 'add') {
            openUserForm(null)
        } else if (obj.event === 'batchDelete') {
            batchRemove()
        } else if (obj.event === 'refresh') {
            state.userTable.reload()
            if (state.activeView === 'workbench') loadDashboard()
            layer.msg('已刷新', { icon: 1, time: 800 })
        }
    })

    table.on('tool(userTable)', function (obj) {
        if (obj.event === 'edit') {
            openUserForm(obj.data)
        } else if (obj.event === 'del') {
            removeUser(obj.data)
        } else if (obj.event === 'toggle') {
            toggleStatus(obj.data)
        }
    })

    form.on('submit(searchSubmit)', function (data) {
        state.userTable.reload({
            where: {
                keyword: (data.field.keyword || '').trim(),
                department: data.field.department || '',
                status: data.field.status || ''
            },
            page: { curr: 1 }
        })
        return false
    })

    $('#resetSearch').on('click', function () {
        $('form[lay-filter="searchForm"]')[0].reset()
        form.render('select')
        state.userTable.reload({
            where: { keyword: '', department: '', status: '' },
            page: { curr: 1 }
        })
    })

    form.on('submit(logSearch)', function (data) {
        state.logTable.reload({
            where: {
                keyword: (data.field.keyword || '').trim(),
                action: data.field.action || ''
            },
            page: { curr: 1 }
        })
        return false
    })

    $('#logReset').on('click', function () {
        $('form[lay-filter="logFilterForm"]')[0].reset()
        form.render('select')
        state.logTable.reload({
            where: { keyword: '', action: '' },
            page: { curr: 1 }
        })
    })

    $('#logClear').on('click', function () {
        layer.confirm(
            '确定清空所有操作日志吗？此操作不可恢复。',
            {
                icon: 3,
                title: '清空日志'
            },
            async function (index) {
                var res = await request(API.logs, { method: 'DELETE' })
                layer.close(index)
                if (res.code !== 200) return showError(res)
                layer.msg(res.msg || '日志已清空', { icon: 1 })
                state.logTable.reload()
                if (state.activeView === 'workbench') loadDashboard()
            }
        )
    })

    /* ---------------- 启动 ---------------- */
    ;(async function bootstrap() {
        var results = await Promise.all([
            request(API.menus),
            request(API.settings),
            request(API.session)
        ])
        var menusRes = results[0]
        var settingsRes = results[1]
        var sessionRes = results[2]

        if (menusRes.code === 200) {
            renderMenus(menusRes.data)
        } else {
            showError(menusRes)
        }

        if (settingsRes.code === 200) {
            state.settingsDefaults = settingsRes.data.defaults
            applySettings(settingsRes.data.settings)
        }

        if (sessionRes.code === 200) {
            renderProfile(sessionRes.data.user)
        }

        await Promise.all([loadOptions(), loadLogActions()])

        var initial = location.hash.replace('#', '') || 'workbench'
        switchView(initial)

        if (sessionRes.code === 200 && !sessionRes.data.loggedIn) {
            openLoginModal()
        }
    })()
})
