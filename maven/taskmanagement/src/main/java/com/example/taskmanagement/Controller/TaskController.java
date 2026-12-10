package com.example.taskmanagement.Controller;


import com.example.taskmanagement.Entity.Tasks;
import com.example.taskmanagement.Entity.User;
import com.example.taskmanagement.Service.TaskService;
import org.springframework.web.bind.annotation.*;


import java.util.List;


@RestController
@RequestMapping("/api")
public class TaskController {


    private final TaskService taskService;


    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }


    // 1. Create a User
    @PostMapping("/users")
    public User createUser(@RequestBody User user) {
        return taskService.createUser(user);
    }


    // 2. Get All Users
    @GetMapping("/users")
    public List<User> getUsers() {
        return taskService.getAllUsers();
    }


    // 3. Create a Task for a specific User
    @PostMapping("/users/{userId}/tasks")
    public Tasks createTask(@PathVariable Long userId, @RequestBody Tasks task) {
        return taskService.createTaskForUser(userId, task);
    }


    // 4. Get All Tasks
    @GetMapping("/tasks")
    public List<Tasks> getTasks() {
        return taskService.getAllTasks();
    }


    // 5. Mark Task as COMPLETED
    @PutMapping("/tasks/{taskId}/complete")
    public Tasks completeTask(@PathVariable Long taskId) {
        return taskService.markTaskCompleted(taskId);
    }


    // 6. Delete a Task
    @DeleteMapping("/tasks/{taskId}")
    public String deleteTask(@PathVariable Long taskId) {
        taskService.deleteTask(taskId);
        return "Task deleted successfully!";
    }
}
