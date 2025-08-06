import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { roleService, Role as APIRole, User as APIUser, PermissionModule } from "@/services/roleService";
import { 
  Shield, 
  Users, 
  Plus, 
  Edit, 
  Trash2,
  Key,
  Lock,
  Unlock,
  UserCheck,
  UserX
} from "lucide-react";

interface Role extends APIRole {
  userCount?: number;
  isSystem?: boolean;
}

interface User extends APIUser {
  status?: 'active' | 'inactive';
  lastLogin?: string;
}

// Remove hardcoded data - will be fetched from API

export function RoleManagement() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [modules, setModules] = useState<PermissionModule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isRoleDialogOpen, setIsRoleDialogOpen] = useState(false);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'roles' | 'users'>('roles');
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [rolesData, usersData, permissionsData] = await Promise.all([
        roleService.getAllRoles(),
        roleService.getAllUsers(),
        roleService.getPermissions()
      ]);
      
      // Add user count to roles
      const rolesWithCount = rolesData.map(role => ({
        ...role,
        userCount: usersData.filter(u => u.role.toLowerCase() === role.id.toLowerCase()).length,
        isSystem: ['admin', 'user'].includes(role.id.toLowerCase())
      }));
      
      setRoles(rolesWithCount);
      setUsers(usersData);
      setModules(permissionsData);
    } catch (error) {
      console.error('Error loading data:', error);
      toast({
        title: "Error",
        description: "Failed to load roles and users",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Role form state
  const [roleForm, setRoleForm] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  // User form state
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    status: 'active' as 'active' | 'inactive'
  });

  const handleCreateRole = () => {
    setSelectedRole(null);
    setRoleForm({
      name: '',
      description: '',
      permissions: []
    });
    setIsRoleDialogOpen(true);
  };

  const handleEditRole = (role: Role) => {
    if (role.isSystem) {
      toast({
        title: "Cannot Edit System Role",
        description: "System roles cannot be modified",
        variant: "destructive"
      });
      return;
    }
    setSelectedRole(role);
    setRoleForm({
      name: role.name,
      description: role.description,
      permissions: role.permissions
    });
    setIsRoleDialogOpen(true);
  };

  const handleSaveRole = () => {
    if (!roleForm.name || !roleForm.description) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    if (selectedRole) {
      // Update existing role
      setRoles(prev => prev.map(r => 
        r.id === selectedRole.id 
          ? { ...r, ...roleForm }
          : r
      ));
      toast({
        title: "Role Updated",
        description: `${roleForm.name} has been updated successfully`
      });
    } else {
      // Create new role
      const newRole: Role = {
        id: Date.now().toString(),
        ...roleForm,
        userCount: 0,
        isSystem: false
      };
      setRoles(prev => [...prev, newRole]);
      toast({
        title: "Role Created",
        description: `${roleForm.name} has been created successfully`
      });
    }

    setIsRoleDialogOpen(false);
  };

  const handleDeleteRole = (role: Role) => {
    if (role.isSystem) {
      toast({
        title: "Cannot Delete System Role",
        description: "System roles cannot be deleted",
        variant: "destructive"
      });
      return;
    }

    if (role.userCount > 0) {
      toast({
        title: "Cannot Delete Role",
        description: "This role has users assigned to it",
        variant: "destructive"
      });
      return;
    }

    if (confirm(`Are you sure you want to delete the role "${role.name}"?`)) {
      setRoles(prev => prev.filter(r => r.id !== role.id));
      toast({
        title: "Role Deleted",
        description: `${role.name} has been deleted`
      });
    }
  };

  const togglePermission = (permission: string) => {
    setRoleForm(prev => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter(p => p !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setUserForm({
      name: '',
      email: '',
      phone: '',
      role: '',
      status: 'active'
    });
    setIsUserDialogOpen(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setUserForm({
      name: user.name,
      email: user.email || '',
      phone: user.phone || '',
      role: user.role,
      status: user.status || 'active'
    });
    setIsUserDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!userForm.name || !userForm.email || !userForm.role) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    try {
      if (selectedUser) {
        // Update existing user
        await roleService.updateUser(selectedUser.id, {
          name: userForm.name,
          phone: userForm.phone,
          role: userForm.role
        });
        toast({
          title: "User Updated",
          description: `${userForm.name} has been updated successfully`
        });
      } else {
        // For new users, we can't create them through this interface
        // They need to register through the auth system
        toast({
          title: "Information",
          description: "New users must register through the registration page",
          variant: "default"
        });
        setIsUserDialogOpen(false);
        return;
      }
      
      await loadData();
    } catch (error) {
      console.error('Error saving user:', error);
      toast({
        title: "Error",
        description: "Failed to save user",
        variant: "destructive"
      });
    }

    setIsUserDialogOpen(false);
  };

  const handleDeleteUser = async (user: User) => {
    if (confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      try {
        await roleService.deleteUser(user.id);
        toast({
          title: "User Deleted",
          description: `${user.name} has been deleted`
        });
        await loadData();
      } catch (error) {
        console.error('Error deleting user:', error);
        toast({
          title: "Error",
          description: "Failed to delete user",
          variant: "destructive"
        });
      }
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Role & Access Management</h1>
        <p className="text-text-subtle">Manage user roles and permissions</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-xl text-text-subtle">Loading roles and users...</p>
        </div>
      ) : (
        <>
          {/* Tab Navigation */}
          <div className="flex gap-4 mb-6">
            <Button
              variant={activeTab === 'roles' ? 'default' : 'outline'}
              onClick={() => setActiveTab('roles')}
              className="flex items-center gap-2"
            >
              <Shield className="h-4 w-4" />
              Roles
            </Button>
            <Button
              variant={activeTab === 'users' ? 'default' : 'outline'}
              onClick={() => setActiveTab('users')}
              className="flex items-center gap-2"
            >
              <Users className="h-4 w-4" />
              Users
            </Button>
          </div>

      {activeTab === 'roles' ? (
        <>
          {/* Roles Section */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">System Roles</h2>
            <Button onClick={handleCreateRole} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create Role
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roles.map((role) => (
              <Card key={role.id}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg flex items-center gap-2">
                        {role.name}
                        {role.isSystem && (
                          <Badge variant="secondary" className="text-xs">
                            System
                          </Badge>
                        )}
                      </CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {role.description}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {!role.isSystem && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditRole(role)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteRole(role)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Users with this role:</span>
                      <span className="font-semibold">{role.userCount}</span>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Permissions:</p>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.length === 0 ? (
                          <Badge variant="outline" className="text-xs">
                            No permissions
                          </Badge>
                        ) : role.permissions.length > 5 ? (
                          <>
                            {role.permissions.slice(0, 3).map(perm => (
                              <Badge key={perm} variant="outline" className="text-xs">
                                {perm.split('.')[0]}
                              </Badge>
                            ))}
                            <Badge variant="outline" className="text-xs">
                              +{role.permissions.length - 3} more
                            </Badge>
                          </>
                        ) : (
                          role.permissions.map(perm => (
                            <Badge key={perm} variant="outline" className="text-xs">
                              {perm.split('.')[0]}
                            </Badge>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Users Section */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold">System Users</h2>
            <Button onClick={handleCreateUser} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add User
            </Button>
          </div>

          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Login</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{user.role}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={user.status === 'active' ? 'default' : 'secondary'}
                        className={user.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                      >
                        {user.status === 'active' ? <UserCheck className="h-3 w-3 mr-1" /> : <UserX className="h-3 w-3 mr-1" />}
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {user.lastLogin}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUser(user)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}

      {/* Role Dialog */}
      <Dialog open={isRoleDialogOpen} onOpenChange={setIsRoleDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedRole ? 'Edit Role' : 'Create New Role'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="roleName">Role Name*</Label>
                <Input
                  id="roleName"
                  value={roleForm.name}
                  onChange={(e) => setRoleForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Content Manager"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="roleDescription">Description*</Label>
                <Input
                  id="roleDescription"
                  value={roleForm.description}
                  onChange={(e) => setRoleForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of the role"
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Permissions</Label>
              {modules.map((module) => (
                <Card key={module.id}>
                  <CardHeader className="py-3">
                    <CardTitle className="text-sm font-medium">
                      {module.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="py-3">
                    <div className="flex flex-wrap gap-4">
                      {module.permissions.map((permission) => {
                        const permissionKey = `${module.id}.${permission}`;
                        return (
                          <div key={permissionKey} className="flex items-center space-x-2">
                            <Switch
                              id={permissionKey}
                              checked={roleForm.permissions.includes(permissionKey)}
                              onCheckedChange={() => togglePermission(permissionKey)}
                            />
                            <Label
                              htmlFor={permissionKey}
                              className="text-sm font-normal cursor-pointer capitalize"
                            >
                              {permission}
                            </Label>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveRole}>
              {selectedRole ? 'Update' : 'Create'} Role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Dialog */}
      <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedUser ? 'Edit User' : 'Add New User'}
            </DialogTitle>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="userName">Name*</Label>
              <Input
                id="userName"
                value={userForm.name}
                onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userEmail">Email*</Label>
              <Input
                id="userEmail"
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="email@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="userRole">Role*</Label>
              <select
                id="userRole"
                className="w-full px-3 py-2 border rounded-md"
                value={userForm.role}
                onChange={(e) => setUserForm(prev => ({ ...prev, role: e.target.value }))}
              >
                <option value="">Select a role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="userStatus"
                checked={userForm.status === 'active'}
                onCheckedChange={(checked) => 
                  setUserForm(prev => ({ ...prev, status: checked ? 'active' : 'inactive' }))
                }
              />
              <Label htmlFor="userStatus" className="font-normal">
                Active User
              </Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUserDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveUser}>
              {selectedUser ? 'Update' : 'Add'} User
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
        </>
      )}
    </div>
  );
}