layui.use(['table', 'form', 'layer', 'element'], function () {
    var table = layui.table
    var form = layui.form
    var layer = layui.layer
    var $ = layui.$

    var API = {
        list: '/api/users',
        stats: '/api/users/stats',
        options: '/api/users/options',
        create: '/api/users',
        update: function (id) {
            return '/api/users/' + id
        },
        remove: function (id) {
            return '/api/users/' + id
        },
        status: function (id) {
            return '/api/users/' + id + '/status'
        },
        batchDelete: '/api/users/batch-delete'
    }

    var state = {
        options: { departments: [], roles: [], statuses: [] },
        editingId: null,
        layerIndex: null
    }
    var tableIns = null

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

    /* ---------------- 统计卡片 ---------------- */
    async function loadStats() {
        var res = await request(API.stats)
        if (res.code !== 200) return
        var data = res.data

        var cards = [
            {
                label: '用户总数',
                value: data.total,
                icon: 'layui-icon-user',
                color: 'blue',
                hint: '今日新增 ' + data.todayNew + ' 人'
            },
            {
                label: '启用账号',
                value: data.enabled,
                icon: 'layui-icon-ok-circle',
                color: 'green',
                hint: '正常使用中'
            },
            {
                label: '禁用账号',
                value: data.disabled,
                icon: 'layui-icon-close-fill',
                color: 'red',
                hint: '已限制登录'
            },
            {
                label: '平均评分',
                value: data.avgScore,
                icon: 'layui-icon-rate-solid',
                color: 'orange',
                hint: '共 ' + data.departments.length + ' 个部门'
            }
        ]

        $('#statCards').html(
            cards
                .map(function (card) {
                    return (
                        '<div class="layui-col-xs6 layui-col-sm3">' +
                        '<div class="stat-card stat-' +
                        card.color +
                        '">' +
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

        var max = Math.max.apply(
            null,
            data.departments
                .map(function (item) {
                    return item.count
                })
                .concat([1])
        )
        $('#deptChart').html(
            data.departments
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

    /* ---------------- 下拉选项 ---------------- */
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
        var res = await request(API.options)
        if (res.code === 200) {
            state.options = res.data
        }
    }

    /* ---------------- 表格 ---------------- */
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

    function initTable() {
        tableIns = table.render({
            elem: '#userTable',
            url: API.list,
            method: 'get',
            toolbar: '#tableToolbar',
            defaultToolbar: ['filter', 'exports', 'print'],
            autoSort: false,
            initSort: { field: 'createTime', order: 'desc' },
            page: {
                layout: ['prev', 'page', 'next', 'skip', 'count', 'limit'],
                groups: 5
            },
            limit: 10,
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

    /* ---------------- 新增 / 编辑 ---------------- */
    function openUserForm(row) {
        var isEdit = !!row
        state.editingId = isEdit ? row.id : null

        layer.open({
            type: 1,
            title: isEdit ? '编辑用户' : '新增用户',
            area: '600px',
            shadeClose: false,
            content: $('#userFormTpl').html(),
            btn: ['保存', '取消'],
            success: function (layero, index) {
                state.layerIndex = index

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

    // 表单提交（只绑定一次，编辑/新增共用）
    // 注意：回调不能声明为 async，否则返回值是 Promise，layui 无法阻止表单默认提交
    form.on('submit(saveUser)', function (data) {
        var isEdit = state.editingId !== null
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
        var res = await request(isEdit ? API.update(state.editingId) : API.create, {
            method: isEdit ? 'PUT' : 'POST',
            body: JSON.stringify(payload)
        })
        layer.close(loading)

        if (res.code === 200) {
            layer.close(state.layerIndex)
            layer.msg(isEdit ? '更新成功' : '新增成功', { icon: 1 })
            tableIns.reload()
            loadStats()
        } else {
            layer.msg(res.msg || '保存失败', { icon: 2 })
        }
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
                var res = await request(API.remove(row.id), { method: 'DELETE' })
                layer.close(index)
                if (res.code === 200) {
                    layer.msg('删除成功', { icon: 1 })
                    tableIns.reload()
                    loadStats()
                } else {
                    layer.msg(res.msg || '删除失败', { icon: 2 })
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
                var res = await request(API.batchDelete, {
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
                    tableIns.reload()
                    loadStats()
                } else {
                    layer.msg(res.msg || '删除失败', { icon: 2 })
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
                var res = await request(API.status(row.id), {
                    method: 'PATCH',
                    body: JSON.stringify({ status: next })
                })
                layer.close(index)
                if (res.code === 200) {
                    layer.msg(res.msg || '操作成功', { icon: 1 })
                    tableIns.reload()
                    loadStats()
                } else {
                    layer.msg(res.msg || '操作失败', { icon: 2 })
                }
            }
        )
    }

    /* ---------------- 事件绑定 ---------------- */
    table.on('toolbar(userTable)', function (obj) {
        if (obj.event === 'add') {
            openUserForm(null)
        } else if (obj.event === 'batchDelete') {
            batchRemove()
        } else if (obj.event === 'refresh') {
            tableIns.reload()
            loadStats()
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
        tableIns.reload({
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
        tableIns.reload({
            where: { keyword: '', department: '', status: '' },
            page: { curr: 1 }
        })
    })

    $('#logoutBtn').on('click', function () {
        layer.msg('示例页面，未实现登录态', { icon: 0 })
    })

    /* ---------------- 启动 ---------------- */
    ;(async function bootstrap() {
        await loadOptions()
        renderSearchSelects()
        initTable()
        loadStats()
    })()
})
