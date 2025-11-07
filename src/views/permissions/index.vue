<template>
  <div class="permissions-management">
    <!-- 头部操作区 -->
    <div class="header">
      <h1>权限管理</h1>
      <div class="header-actions">
        <el-button type="primary" @click="handleAddRole">
          <el-icon><Plus /></el-icon>
          新增角色
        </el-button>
        <el-button type="success" @click="handleRefresh">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="角色名称">
          <el-input v-model="searchForm.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择状态">
            <el-option label="启用" value="active" />
            <el-option label="禁用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 角色列表 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="filteredRoles"
        style="width: 100%"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="角色ID" width="120" />
        <el-table-column prop="name" label="角色名称" width="150">
          <template #default="scope">
            <div class="role-name">
              <el-tag
                :type="scope.row.isDefault ? 'warning' : 'primary'"
                effect="dark"
              >
                {{ scope.row.name }}
              </el-tag>
              <span v-if="scope.row.isDefault" class="default-tag">默认</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="角色描述" min-width="200" />
        <el-table-column prop="userCount" label="用户数量" width="100" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              v-if="scope.row.status === 'active'"
              type="success"
            >
              启用
            </el-tag>
            <el-tag
              v-else-if="scope.row.status === 'inactive'"
              type="danger"
            >
              禁用
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleEditRole(scope.row)"
              :disabled="scope.row.isDefault"
            >
              编辑
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="handlePermissionSetting(scope.row)"
            >
              权限设置
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDeleteRole(scope.row)"
              :disabled="scope.row.isDefault || scope.row.userCount > 0"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 用户角色分配 -->
    <el-card class="user-role-card">
      <template #header>
        <div class="card-header">
          <span>用户角色分配</span>
          <el-button type="primary" size="small" @click="handleUserRoleAssign">
            批量分配角色
          </el-button>
        </div>
      </template>
      <el-table
        v-loading="userLoading"
        :data="userList"
        style="width: 100%"
        @selection-change="handleUserSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="用户ID" width="120" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="realName" label="真实姓名" width="120" />
        <el-table-column prop="email" label="邮箱" width="180" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="roleName" label="当前角色" width="150">
          <template #default="scope">
            <el-tag
              :type="getRoleType(scope.row.roleId)"
              effect="plain"
            >
              {{ scope.row.roleName || '未分配' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              v-if="scope.row.status === 'active'"
              type="success"
            >
              启用
            </el-tag>
            <el-tag
              v-else-if="scope.row.status === 'inactive'"
              type="danger"
            >
              禁用
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleAssignRoleToUser(scope.row)"
            >
              分配角色
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑角色对话框 -->
    <el-dialog
      v-model="roleDialogVisible"
      :title="isEditMode ? '编辑角色' : '新增角色'"
      width="500px"
    >
      <el-form :model="roleForm" :rules="roleFormRules" ref="roleFormRef">
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="roleForm.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="roleForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="roleForm.status"
            active-value="active"
            inactive-value="inactive"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeRoleDialog">取消</el-button>
          <el-button type="primary" @click="submitRoleForm">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 权限设置对话框 -->
    <el-dialog
      v-model="permissionDialogVisible"
      title="权限设置"
      width="800px"
    >
      <div class="permission-setting">
        <h3>角色：{{ currentRole?.name }}</h3>
        <el-checkbox
          v-model="permissionAll"
          :indeterminate="permissionIndeterminate"
          @change="handlePermissionAllChange"
        >
          全选
        </el-checkbox>
        <el-divider />
        <el-tree
          v-model="rolePermissions"
          :data="permissionTree"
          show-checkbox
          node-key="id"
          :props="permissionProps"
          @check-change="handlePermissionChange"
        />
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closePermissionDialog">取消</el-button>
          <el-button type="primary" @click="savePermissionSetting">保存设置</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 用户角色分配对话框 -->
    <el-dialog
      v-model="assignDialogVisible"
      title="分配角色"
      width="500px"
    >
      <el-form :model="assignForm" :rules="assignFormRules" ref="assignFormRef">
        <el-form-item label="选择角色" prop="roleId">
          <el-select
            v-model="assignForm.roleId"
            placeholder="请选择角色"
            style="width: 100%"
          >
            <el-option
              v-for="role in roles"
              :key="role.id"
              :label="role.name"
              :value="role.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="应用用户">
          <div v-if="selectedUsers.length > 0" class="selected-users">
            <el-tag
              v-for="user in selectedUsers"
              :key="user.id"
              closable
              :disable-transitions="false"
              @close="removeUserFromSelection(user)"
            >
              {{ user.realName || user.username }}
            </el-tag>
          </div>
          <div v-else class="no-selected">
            {{ assignedUser ? '当前用户' : '请选择用户' }}
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="closeAssignDialog">取消</el-button>
          <el-button type="primary" @click="submitAssignForm">确定分配</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  Plus,
  Search,
  Refresh
} from '@element-plus/icons-vue';

// 定义数据类型
interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
  createdAt: string;
  status: string;
  isDefault: boolean;
  permissions: string[];
}

interface User {
  id: string;
  username: string;
  realName: string;
  email: string;
  phone: string;
  roleId?: string;
  roleName?: string;
  status: string;
}

interface Permission {
  id: string;
  name: string;
  label: string;
  children?: Permission[];
}

// 状态定义
const loading = ref(false);
const userLoading = ref(false);
const roleDialogVisible = ref(false);
const permissionDialogVisible = ref(false);
const assignDialogVisible = ref(false);
const isEditMode = ref(false);
const selectedRoles = ref<Role[]>([]);
const selectedRole = ref<Role | null>(null);
const currentRole = ref<Role | null>(null);
const selectedUsers = ref<User[]>([]);
const assignedUser = ref<User | null>(null);
const permissionAll = ref(false);
const permissionIndeterminate = ref(false);
const roleFormRef = ref();
const assignFormRef = ref();

// 搜索表单
const searchForm = reactive({
  roleName: '',
  status: ''
});

// 角色表单
const roleForm = reactive<Partial<Role>>({
  name: '',
  description: '',
  status: 'active'
});

// 角色分配表单
const assignForm = reactive({
  roleId: ''
});

// 角色数据
const roles = ref<Role[]>([]);
const userList = ref<User[]>([]);

// 角色表单验证规则
const roleFormRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入角色描述', trigger: 'blur' }],
  status: [{ required: true, message: '请选择状态', trigger: 'change' }]
};

// 角色分配验证规则
const assignFormRules = {
  roleId: [{ required: true, message: '请选择角色', trigger: 'change' }]
};

// 权限树配置
const permissionProps = {
  children: 'children',
  label: 'label',
  value: 'id'
};

// 角色权限
const rolePermissions = ref<string[]>([]);

// 权限树数据
const permissionTree = ref<Permission[]>([
  {
    id: 'appointment_manage',
    name: 'appointment_manage',
    label: '预约管理',
    children: [
      {
        id: 'appointment_view',
        name: 'appointment_view',
        label: '查看预约'
      },
      {
        id: 'appointment_create',
        name: 'appointment_create',
        label: '创建预约'
      },
      {
        id: 'appointment_edit',
        name: 'appointment_edit',
        label: '编辑预约'
      },
      {
        id: 'appointment_delete',
        name: 'appointment_delete',
        label: '删除预约'
      }
    ]
  },
  {
    id: 'customer_manage',
    name: 'customer_manage',
    label: '客户管理',
    children: [
      {
        id: 'customer_view',
        name: 'customer_view',
        label: '查看客户'
      },
      {
        id: 'customer_create',
        name: 'customer_create',
        label: '创建客户'
      },
      {
        id: 'customer_edit',
        name: 'customer_edit',
        label: '编辑客户'
      },
      {
        id: 'customer_delete',
        name: 'customer_delete',
        label: '删除客户'
      }
    ]
  },
  {
    id: 'pet_manage',
    name: 'pet_manage',
    label: '宠物管理',
    children: [
      {
        id: 'pet_view',
        name: 'pet_view',
        label: '查看宠物'
      },
      {
        id: 'pet_create',
        name: 'pet_create',
        label: '创建宠物'
      },
      {
        id: 'pet_edit',
        name: 'pet_edit',
        label: '编辑宠物'
      },
      {
        id: 'pet_delete',
        name: 'pet_delete',
        label: '删除宠物'
      }
    ]
  },
  {
    id: 'inventory_manage',
    name: 'inventory_manage',
    label: '库存管理',
    children: [
      {
        id: 'inventory_view',
        name: 'inventory_view',
        label: '查看库存'
      },
      {
        id: 'inventory_add',
        name: 'inventory_add',
        label: '添加库存'
      },
      {
        id: 'inventory_update',
        name: 'inventory_update',
        label: '更新库存'
      },
      {
        id: 'inventory_delete',
        name: 'inventory_delete',
        label: '删除库存'
      }
    ]
  },
  {
    id: 'checkout_manage',
    name: 'checkout_manage',
    label: '结账管理',
    children: [
      {
        id: 'checkout_view',
        name: 'checkout_view',
        label: '查看订单'
      },
      {
        id: 'checkout_create',
        name: 'checkout_create',
        label: '创建订单'
      },
      {
        id: 'checkout_refund',
        name: 'checkout_refund',
        label: '退款处理'
      }
    ]
  },
  {
    id: 'staff_manage',
    name: 'staff_manage',
    label: '员工管理',
    children: [
      {
        id: 'staff_view',
        name: 'staff_view',
        label: '查看员工'
      },
      {
        id: 'staff_create',
        name: 'staff_create',
        label: '创建员工'
      },
      {
        id: 'staff_edit',
        name: 'staff_edit',
        label: '编辑员工'
      },
      {
        id: 'staff_delete',
        name: 'staff_delete',
        label: '删除员工'
      }
    ]
  },
  {
    id: 'permissions_manage',
    name: 'permissions_manage',
    label: '权限管理',
    children: [
      {
        id: 'role_view',
        name: 'role_view',
        label: '查看角色'
      },
      {
        id: 'role_create',
        name: 'role_create',
        label: '创建角色'
      },
      {
        id: 'role_edit',
        name: 'role_edit',
        label: '编辑角色'
      },
      {
        id: 'role_delete',
        name: 'role_delete',
        label: '删除角色'
      },
      {
        id: 'permission_assign',
        name: 'permission_assign',
        label: '分配权限'
      }
    ]
  },
  {
    id: 'analytics_view',
    name: 'analytics_view',
    label: '数据分析',
    children: [
      {
        id: 'appointment_stats',
        name: 'appointment_stats',
        label: '预约统计'
      },
      {
        id: 'revenue_stats',
        name: 'revenue_stats',
        label: '收入统计'
      },
      {
        id: 'customer_stats',
        name: 'customer_stats',
        label: '客户统计'
      }
    ]
  }
]);

// 计算属性
const filteredRoles = computed(() => {
  return roles.value.filter(role => {
    let match = true;
    
    if (searchForm.roleName) {
      match = match && role.name.toLowerCase().includes(searchForm.roleName.toLowerCase());
    }
    
    if (searchForm.status) {
      match = match && role.status === searchForm.status;
    }
    
    return match;
  });
});

// 初始化
onMounted(() => {
  loadRoles();
  loadUsers();
});

// 加载角色数据
const loadRoles = () => {
  loading.value = true;
  
  // 模拟API调用
  setTimeout(() => {
    roles.value = [
      {
        id: 'ROLE_ADMIN',
        name: '系统管理员',
        description: '系统管理员，拥有所有权限',
        userCount: 1,
        createdAt: '2023-01-01 00:00:00',
        status: 'active',
        isDefault: true,
        permissions: [] // 默认拥有所有权限
      },
      {
        id: 'ROLE_MANAGER',
        name: '店铺经理',
        description: '店铺经理，拥有除权限管理外的所有权限',
        userCount: 2,
        createdAt: '2023-01-01 00:00:00',
        status: 'active',
        isDefault: false,
        permissions: [
          'appointment_manage', 'appointment_view', 'appointment_create', 'appointment_edit', 'appointment_delete',
          'customer_manage', 'customer_view', 'customer_create', 'customer_edit', 'customer_delete',
          'pet_manage', 'pet_view', 'pet_create', 'pet_edit', 'pet_delete',
          'inventory_manage', 'inventory_view', 'inventory_add', 'inventory_update', 'inventory_delete',
          'checkout_manage', 'checkout_view', 'checkout_create', 'checkout_refund',
          'staff_manage', 'staff_view', 'staff_create', 'staff_edit', 'staff_delete',
          'analytics_view', 'appointment_stats', 'revenue_stats', 'customer_stats'
        ]
      },
      {
        id: 'ROLE_STAFF',
        name: '普通员工',
        description: '普通员工，拥有基础操作权限',
        userCount: 5,
        createdAt: '2023-01-01 00:00:00',
        status: 'active',
        isDefault: false,
        permissions: [
          'appointment_view', 'appointment_create', 'appointment_edit',
          'customer_view', 'customer_create', 'customer_edit',
          'pet_view', 'pet_create', 'pet_edit',
          'inventory_view',
          'checkout_view', 'checkout_create'
        ]
      },
      {
        id: 'ROLE_RECEPTIONIST',
        name: '前台接待',
        description: '前台接待，负责客户接待和预约登记',
        userCount: 3,
        createdAt: '2023-01-01 00:00:00',
        status: 'active',
        isDefault: false,
        permissions: [
          'appointment_manage', 'appointment_view', 'appointment_create', 'appointment_edit', 'appointment_delete',
          'customer_manage', 'customer_view', 'customer_create', 'customer_edit',
          'pet_view', 'pet_create', 'pet_edit',
          'checkout_manage', 'checkout_view', 'checkout_create',
          'analytics_view', 'appointment_stats', 'customer_stats'
        ]
      },
      {
        id: 'ROLE_GROOMER',
        name: '美容师',
        description: '宠物美容师，负责宠物美容服务',
        userCount: 4,
        createdAt: '2023-01-01 00:00:00',
        status: 'active',
        isDefault: false,
        permissions: [
          'appointment_view',
          'pet_view', 'pet_edit',
          'checkout_view'
        ]
      }
    ];
    
    loading.value = false;
  }, 500);
};

// 加载用户数据
const loadUsers = () => {
  userLoading.value = true;
  
  // 模拟API调用
  setTimeout(() => {
    userList.value = [
      {
        id: 'USER001',
        username: 'admin',
        realName: '系统管理员',
        email: 'admin@example.com',
        phone: '13800138000',
        roleId: 'ROLE_ADMIN',
        roleName: '系统管理员',
        status: 'active'
      },
      {
        id: 'USER002',
        username: 'manager1',
        realName: '张经理',
        email: 'manager1@example.com',
        phone: '13800138001',
        roleId: 'ROLE_MANAGER',
        roleName: '店铺经理',
        status: 'active'
      },
      {
        id: 'USER003',
        username: 'manager2',
        realName: '李经理',
        email: 'manager2@example.com',
        phone: '13800138002',
        roleId: 'ROLE_MANAGER',
        roleName: '店铺经理',
        status: 'active'
      },
      {
        id: 'USER004',
        username: 'reception1',
        realName: '王前台',
        email: 'reception1@example.com',
        phone: '13800138003',
        roleId: 'ROLE_RECEPTIONIST',
        roleName: '前台接待',
        status: 'active'
      },
      {
        id: 'USER005',
        username: 'groomer1',
        realName: '赵美容师',
        email: 'groomer1@example.com',
        phone: '13800138004',
        roleId: 'ROLE_GROOMER',
        roleName: '美容师',
        status: 'active'
      },
      {
        id: 'USER006',
        username: 'staff1',
        realName: '孙员工',
        email: 'staff1@example.com',
        phone: '13800138005',
        roleId: 'ROLE_STAFF',
        roleName: '普通员工',
        status: 'active'
      },
      {
        id: 'USER007',
        username: 'newuser',
        realName: '新用户',
        email: 'newuser@example.com',
        phone: '13800138006',
        status: 'active'
      }
    ];
    
    userLoading.value = false;
  }, 500);
};

// 获取角色类型
const getRoleType = (roleId?: string): string => {
  if (!roleId) return 'info';
  
  const role = roles.value.find(r => r.id === roleId);
  if (role?.isDefault) return 'warning';
  if (roleId === 'ROLE_MANAGER') return 'primary';
  if (roleId === 'ROLE_RECEPTIONIST') return 'success';
  if (roleId === 'ROLE_GROOMER') return 'info';
  if (roleId === 'ROLE_STAFF') return 'info';
  
  return 'info';
};

// 处理搜索
const handleSearch = () => {
  // 搜索逻辑已通过计算属性实现
};

// 处理重置
const handleReset = () => {
  Object.assign(searchForm, {
    roleName: '',
    status: ''
  });
};

// 选择变化
const handleSelectionChange = (selection: Role[]) => {
  selectedRoles.value = selection;
};

// 用户选择变化
const handleUserSelectionChange = (selection: User[]) => {
  selectedUsers.value = selection;
};

// 行点击
const handleRowClick = (row: Role) => {
  selectedRole.value = row;
};

// 刷新
const handleRefresh = () => {
  loadRoles();
  loadUsers();
  ElMessage.success('刷新成功');
};

// 新增角色
const handleAddRole = () => {
  isEditMode.value = false;
  Object.assign(roleForm, {
    name: '',
    description: '',
    status: 'active'
  });
  roleDialogVisible.value = true;
};

// 编辑角色
const handleEditRole = (role: Role) => {
  isEditMode.value = true;
  Object.assign(roleForm, {
    id: role.id,
    name: role.name,
    description: role.description,
    status: role.status
  });
  roleDialogVisible.value = true;
};

// 删除角色
const handleDeleteRole = (role: Role) => {
  if (role.isDefault) {
    ElMessage.warning('默认角色不能删除');
    return;
  }
  
  if (role.userCount > 0) {
    ElMessage.warning('该角色下还有用户，不能删除');
    return;
  }
  
  ElMessageBox.confirm(
    `确定要删除角色「${role.name}」吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  )
    .then(() => {
      // 实际应用中应该调用API删除
      roles.value = roles.value.filter(item => item.id !== role.id);
      ElMessage.success('删除成功');
    })
    .catch(() => {
      // 取消删除
    });
};

// 权限设置
const handlePermissionSetting = (role: Role) => {
  currentRole.value = role;
  rolePermissions.value = [...(role.permissions || [])];
  updatePermissionAllStatus();
  permissionDialogVisible.value = true;
};

// 分配角色给用户
const handleAssignRoleToUser = (user: User) => {
  assignedUser.value = user;
  selectedUsers.value = [user];
  assignForm.roleId = user.roleId || '';
  assignDialogVisible.value = true;
};

// 批量分配角色
const handleUserRoleAssign = () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择要分配角色的用户');
    return;
  }
  
  assignedUser.value = null;
  assignForm.roleId = '';
  assignDialogVisible.value = true;
};

// 从选择中移除用户
const removeUserFromSelection = (user: User) => {
  selectedUsers.value = selectedUsers.value.filter(u => u.id !== user.id);
  if (assignedUser.value?.id === user.id) {
    assignedUser.value = null;
  }
};

// 提交角色表单
const submitRoleForm = async () => {
  try {
    await roleFormRef.value.validate();
    
    if (isEditMode.value) {
      // 更新角色
      const index = roles.value.findIndex(item => item.id === roleForm.id);
      if (index !== -1) {
        roles.value[index] = {
          ...roles.value[index],
          name: roleForm.name || '',
          description: roleForm.description || '',
          status: roleForm.status || 'active'
        };
        ElMessage.success('更新成功');
      }
    } else {
      // 新增角色
      const newRole: Role = {
        id: `ROLE_${Date.now()}`,
        name: roleForm.name || '',
        description: roleForm.description || '',
        userCount: 0,
        createdAt: new Date().toISOString(),
        status: roleForm.status || 'active',
        isDefault: false,
        permissions: []
      };
      roles.value.push(newRole);
      ElMessage.success('新增成功');
    }
    
    roleDialogVisible.value = false;
  } catch (error) {
    // 表单验证失败
  }
};

// 保存权限设置
const savePermissionSetting = () => {
  if (currentRole.value) {
    const index = roles.value.findIndex(item => item.id === currentRole.value?.id);
    if (index !== -1) {
      roles.value[index] = {
        ...roles.value[index],
        permissions: [...rolePermissions.value]
      };
      ElMessage.success('权限设置保存成功');
      permissionDialogVisible.value = false;
    }
  }
};

// 提交角色分配表单
const submitAssignForm = async () => {
  try {
    await assignFormRef.value.validate();
    
    if (selectedUsers.value.length === 0) {
      ElMessage.warning('请选择要分配角色的用户');
      return;
    }
    
    const role = roles.value.find(r => r.id === assignForm.roleId);
    if (!role) {
      ElMessage.warning('角色不存在');
      return;
    }
    
    // 更新用户角色
    selectedUsers.value.forEach(user => {
      const index = userList.value.findIndex(u => u.id === user.id);
      if (index !== -1) {
        userList.value[index] = {
          ...userList.value[index],
          roleId: assignForm.roleId,
          roleName: role.name
        };
      }
    });
    
    ElMessage.success(`成功为 ${selectedUsers.value.length} 个用户分配角色`);
    
    // 重置选择
    selectedUsers.value = [];
    assignedUser.value = null;
    assignDialogVisible.value = false;
  } catch (error) {
    // 表单验证失败
  }
};

// 关闭角色对话框
const closeRoleDialog = () => {
  roleDialogVisible.value = false;
  roleFormRef.value?.resetFields();
};

// 关闭权限对话框
const closePermissionDialog = () => {
  permissionDialogVisible.value = false;
  rolePermissions.value = [];
  currentRole.value = null;
};

// 关闭分配对话框
const closeAssignDialog = () => {
  assignDialogVisible.value = false;
  assignFormRef.value?.resetFields();
  selectedUsers.value = [];
  assignedUser.value = null;
};

// 更新权限全选状态
const updatePermissionAllStatus = () => {
  const allPermissions = getAllPermissionIds();
  const checkedCount = rolePermissions.value.length;
  
  permissionAll.value = checkedCount > 0 && checkedCount === allPermissions.length;
  permissionIndeterminate.value = checkedCount > 0 && checkedCount < allPermissions.length;
};

// 获取所有权限ID
const getAllPermissionIds = (): string[] => {
  const ids: string[] = [];
  
  const collectIds = (permissions: Permission[]) => {
    permissions.forEach(permission => {
      ids.push(permission.id);
      if (permission.children && permission.children.length > 0) {
        collectIds(permission.children);
      }
    });
  };
  
  collectIds(permissionTree.value);
  return ids;
};

// 处理权限全选变化
const handlePermissionAllChange = (checked: boolean) => {
  if (checked) {
    rolePermissions.value = getAllPermissionIds();
  } else {
    rolePermissions.value = [];
  }
  permissionAll.value = checked;
  permissionIndeterminate.value = false;
};

// 处理权限变化
const handlePermissionChange = () => {
  updatePermissionAllStatus();
};
</script>

<style scoped lang="scss">
.permissions-management {
  padding: 20px;
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h1 {
      margin: 0;
      font-size: 24px;
    }
    
    .header-actions {
      display: flex;
      gap: 10px;
    }
  }
  
  .search-card {
    margin-bottom: 20px;
  }
  
  .search-form {
    display: flex;
    align-items: center;
  }
  
  .table-card,
  .user-role-card {
    margin-bottom: 20px;
  }
  
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
  }
  
  .role-name {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  
  .default-tag {
    font-size: 12px;
    color: #e6a23c;
  }
  
  .permission-setting {
    h3 {
      margin-bottom: 16px;
    }
    
    .el-tree {
      max-height: 400px;
      overflow-y: auto;
    }
  }
  
  .selected-users {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    max-height: 120px;
    overflow-y: auto;
    padding: 8px;
    border: 1px solid #ebeef5;
    border-radius: 4px;
  }
  
  .no-selected {
    color: #909399;
    font-style: italic;
    padding: 8px;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .permissions-management {
    padding: 10px;
    
    .header {
      flex-direction: column;
      align-items: stretch;
      gap: 15px;
    }
    
    .search-form {
      flex-direction: column;
      align-items: stretch;
      
      .el-form-item {
        width: 100%;
      }
    }
  }
}
</style>