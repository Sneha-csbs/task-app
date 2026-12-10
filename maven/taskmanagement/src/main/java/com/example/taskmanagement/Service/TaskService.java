
package com.example.taskmanagement.Service;

import com.example.taskmanagement.Entity.Tasks;
import com.example.taskmanagement.Entity.User;
import com.example.taskmanagement.Repository.TaskRepository;
import com.example.taskmanagement.Repository.UserRepository;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepo;
    private final UserRepository userRepo;

    public TaskService(TaskRepository taskRepo, UserRepository userRepo) {
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
    }

    // Create User
    public User createUser(User user) {
        return userRepo.save(user);
    }

    // Get All Users
    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    // Create Task for User
    public Tasks createTaskForUser(Long userId, Tasks task) {

        User user = userRepo.findById(userId)
                .orElseThrow(() ->
                    new RuntimeException("User not found with ID: " + userId));

        task.setCompleted(false);
        task.setUser(user);

        return taskRepo.save(task);
    }

    // Get All Tasks
    public List<Tasks> getAllTasks() {
        return taskRepo.findAll();
    }

    // Mark Task as Completed
    public Tasks markTaskCompleted(Long taskId) {

        Tasks task = taskRepo.findById(taskId)
                .orElseThrow(() ->
                    new RuntimeException("Task not found with ID: " + taskId));

        task.setCompleted(true);

        return taskRepo.save(task);
    }

    // Delete Task
    public void deleteTask(Long taskId) {
        taskRepo.deleteById(taskId);
    }
}
