'use strict';

// In-memory database to store issues
const issuesDB = {};

module.exports = function (app) {

  app.route('/api/issues/:project')
  
    .get(function (req, res){
      let project = req.params.project;
      
      // Get all issues for the project
      let projectIssues = issuesDB[project] || [];
      
      // Filter by query parameters if provided
      let filteredIssues = projectIssues.filter(issue => {
        for (let key in req.query) {
          // Convert boolean strings to actual booleans for comparison
          let queryValue = req.query[key];
          let issueValue = issue[key];
          
          if (key === 'open') {
            queryValue = queryValue === 'true';
          }
          
          if (issueValue != queryValue) {
            return false;
          }
        }
        return true;
      });
      
      res.json(filteredIssues);
    })
    
    .post(function (req, res){
      let project = req.params.project;
      
      // Check for required fields
      if (!req.body.issue_title || !req.body.issue_text || !req.body.created_by) {
        return res.json({ error: 'required field(s) missing' });
      }
      
      // Initialize project array if it doesn't exist
      if (!issuesDB[project]) {
        issuesDB[project] = [];
      }
      
      // Create new issue object
      const newIssue = {
        _id: generateId(),
        issue_title: req.body.issue_title,
        issue_text: req.body.issue_text,
        created_by: req.body.created_by,
        assigned_to: req.body.assigned_to || '',
        status_text: req.body.status_text || '',
        created_on: new Date().toISOString(),
        updated_on: new Date().toISOString(),
        open: true
      };
      
      // Add to database
      issuesDB[project].push(newIssue);
      
      res.json(newIssue);
    })
    
    .put(function (req, res){
      let project = req.params.project;
      
      // Check if _id is provided
      if (!req.body._id) {
        return res.json({ error: 'missing _id' });
      }
      
      const _id = req.body._id;
      
      // Check if there are fields to update
      const updateFields = ['issue_title', 'issue_text', 'created_by', 'assigned_to', 'status_text', 'open'];
      const hasUpdates = updateFields.some(field => req.body[field] !== undefined);
      
      if (!hasUpdates) {
        return res.json({ error: 'no update field(s) sent', '_id': _id });
      }
      
      // Find the issue
      const projectIssues = issuesDB[project] || [];
      const issueIndex = projectIssues.findIndex(issue => issue._id === _id);
      
      if (issueIndex === -1) {
        return res.json({ error: 'could not update', '_id': _id });
      }
      
      // Update the issue
      const issue = projectIssues[issueIndex];
      
      if (req.body.issue_title !== undefined) issue.issue_title = req.body.issue_title;
      if (req.body.issue_text !== undefined) issue.issue_text = req.body.issue_text;
      if (req.body.created_by !== undefined) issue.created_by = req.body.created_by;
      if (req.body.assigned_to !== undefined) issue.assigned_to = req.body.assigned_to;
      if (req.body.status_text !== undefined) issue.status_text = req.body.status_text;
      if (req.body.open !== undefined) issue.open = req.body.open;
      
      issue.updated_on = new Date().toISOString();
      
      res.json({ result: 'successfully updated', '_id': _id });
    })
    
    .delete(function (req, res){
      let project = req.params.project;
      
      // Check if _id is provided
      if (!req.body._id) {
        return res.json({ error: 'missing _id' });
      }
      
      const _id = req.body._id;
      
      // Find and delete the issue
      const projectIssues = issuesDB[project] || [];
      const issueIndex = projectIssues.findIndex(issue => issue._id === _id);
      
      if (issueIndex === -1) {
        return res.json({ error: 'could not delete', '_id': _id });
      }
      
      // Remove the issue
      projectIssues.splice(issueIndex, 1);
      
      res.json({ result: 'successfully deleted', '_id': _id });
    });
    
};

// Helper function to generate unique IDs
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
