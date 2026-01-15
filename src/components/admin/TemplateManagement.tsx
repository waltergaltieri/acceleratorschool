import React, { useState } from 'react';
import type { MessageTemplate } from '../../types';
import { useTemplates } from '../../stores';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { TemplateEditor } from './TemplateEditor';
import { TemplatePreview } from './TemplatePreview';

export const TemplateManagement: React.FC = () => {
  const { 
    getAllTemplates, 
    createTemplate, 
    updateTemplate, 
    deleteTemplate 
  } = useTemplates();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<MessageTemplate | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'email' | 'sms' | 'notification'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const allTemplates = getAllTemplates();

  // Filter templates based on search and filters
  const filteredTemplates = allTemplates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.subject.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = filterType === 'all' || template.type === filterType;
    
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'active' && template.isActive) ||
                         (filterStatus === 'inactive' && !template.isActive);

    return matchesSearch && matchesType && matchesStatus;
  });

  const handleCreateTemplate = () => {
    setSelectedTemplate(undefined);
    setIsEditorOpen(true);
  };

  const handleEditTemplate = (template: MessageTemplate) => {
    setSelectedTemplate(template);
    setIsEditorOpen(true);
  };

  const handlePreviewTemplate = (template: MessageTemplate) => {
    setSelectedTemplate(template);
    setIsPreviewOpen(true);
  };

  const handleSaveTemplate = (templateData: Omit<MessageTemplate, 'id'> | MessageTemplate) => {
    if ('id' in templateData) {
      // Update existing template
      updateTemplate(templateData.id, templateData);
    } else {
      // Create new template
      createTemplate(templateData);
    }
  };

  const handleDeleteTemplate = (template: MessageTemplate) => {
    if (window.confirm(`Are you sure you want to delete the template "${template.name}"?`)) {
      deleteTemplate(template.id);
    }
  };

  const handleToggleActive = (template: MessageTemplate) => {
    updateTemplate(template.id, { isActive: !template.isActive });
  };

  const getTypeVariant = (type: string) => {
    switch (type) {
      case 'email': return 'info';
      case 'sms': return 'success';
      case 'notification': return 'warning';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Communication Templates</h1>
          <p className="text-gray-600 mt-1">
            Manage email and message templates with variable substitution
          </p>
        </div>
        <Button
          variant="primary"
          onClick={handleCreateTemplate}
        >
          Create New Template
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <input
              type="text"
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Type Filter */}
          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Types</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="notification">Notification</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Templates List */}
      <div className="grid gap-4">
        {filteredTemplates.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-gray-500">
              {allTemplates.length === 0 ? (
                <>
                  <h3 className="text-lg font-medium mb-2">No templates yet</h3>
                  <p>Create your first communication template to get started.</p>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-medium mb-2">No templates match your filters</h3>
                  <p>Try adjusting your search or filter criteria.</p>
                </>
              )}
            </div>
          </Card>
        ) : (
          filteredTemplates.map((template) => (
            <Card key={template.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-medium">{template.name}</h3>
                    <Badge variant={getTypeVariant(template.type)}>
                      {template.type.toUpperCase()}
                    </Badge>
                    <Badge variant={template.isActive ? 'success' : 'default'}>
                      {template.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                  
                  <div className="text-sm text-gray-600 mb-2">
                    <strong>Subject:</strong> {template.subject}
                  </div>
                  
                  <div className="text-sm text-gray-500 mb-3">
                    {template.variables && template.variables.length > 0 ? (
                      <>
                        <strong>Variables:</strong> {template.variables.join(', ')}
                      </>
                    ) : (
                      'No variables'
                    )}
                  </div>
                  
                  <div className="text-xs text-gray-400">
                    ID: {template.id}
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handlePreviewTemplate(template)}
                  >
                    Preview
                  </Button>
                  
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleEditTemplate(template)}
                  >
                    Edit
                  </Button>
                  
                  <Button
                    variant={template.isActive ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => handleToggleActive(template)}
                  >
                    {template.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                  
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteTemplate(template)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Statistics */}
      <Card className="p-4">
        <h3 className="font-medium mb-3">Template Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-blue-600">{allTemplates.length}</div>
            <div className="text-sm text-gray-600">Total Templates</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600">
              {allTemplates.filter(t => t.isActive).length}
            </div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600">
              {allTemplates.filter(t => t.type === 'email').length}
            </div>
            <div className="text-sm text-gray-600">Email Templates</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-purple-600">
              {allTemplates.filter(t => t.variables && t.variables.length > 0).length}
            </div>
            <div className="text-sm text-gray-600">With Variables</div>
          </div>
        </div>
      </Card>

      {/* Template Editor Modal */}
      <TemplateEditor
        template={selectedTemplate}
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveTemplate}
      />

      {/* Template Preview Modal */}
      {selectedTemplate && (
        <TemplatePreview
          template={selectedTemplate}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  );
};