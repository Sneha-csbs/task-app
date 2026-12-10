
package com.example.taskmanagement;

import java.util.List;
import java.util.Optional;
import java.util.Scanner;

import com.example.taskmanagement.Entity.Tasks;
import com.example.taskmanagement.Entity.User;
import com.example.taskmanagement.Repository.TaskRepository;
import com.example.taskmanagement.Repository.UserRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class TaskmanagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(TaskmanagementApplication.class, args);
    }

    @Bean
    CommandLineRunner runCLI(UserRepository userRepo,
                             TaskRepository taskRepo) {

        return args -> {

            Scanner sc = new Scanner(System.in);
            int choice;

            do {
                System.out.println("\n===== TASK MANAGEMENT SYSTEM =====");
                System.out.println("1. Create New User");
                System.out.println("2. Create New Task");
                System.out.println("3. Mark Task as Completed");
                System.out.println("4. List All Users");
                System.out.println("5. List All Tasks");
                System.out.println("6. Delete a Task");
                System.out.println("0. Exit");

                System.out.print("Enter your choice: ");

                while (!sc.hasNextInt()) {
                    System.out.println("Invalid input! Enter a number.");
                    sc.nextLine();
                    System.out.print("Enter your choice: ");
                }

                choice = sc.nextInt();
                sc.nextLine();

                switch (choice) {

                    // 1. Create New User
                    case 1:
                        User user = new User();

                        System.out.print("Enter username: ");
                        user.setUsername(sc.nextLine());

                        System.out.print("Enter email: ");
                        user.setEmail(sc.nextLine());

                        userRepo.save(user);

                        System.out.println("User created successfully!");
                        System.out.println("User ID: " + user.getId());
                        break;

                    // 2. Create New Task
                    case 2:
                        System.out.print("Enter task title: ");
                        String title = sc.nextLine();

                        System.out.print("Enter task description: ");
                        String description = sc.nextLine();

                        System.out.print("Enter user ID: ");
                        Long userId = sc.nextLong();
                        sc.nextLine();

                        Optional<User> optionalUser =
                                userRepo.findById(userId);

                        if (optionalUser.isPresent()) {

                            Tasks task = new Tasks();

                            task.setTitle(title);
                            task.setDescription(description);
                            task.setCompleted(false);
                            task.setUser(optionalUser.get());

                            taskRepo.save(task);

                            System.out.println("Task created successfully!");
                            System.out.println("Task ID: " + task.getId());

                        } else {
                            System.out.println("User not found!");
                        }
                        break;

                    // 3. Mark Task as Completed
                    case 3:
                        System.out.print("Enter task ID: ");
                        Long completeId = sc.nextLong();
                        sc.nextLine();

                        Optional<Tasks> taskToComplete =
                                taskRepo.findById(completeId);

                        if (taskToComplete.isPresent()) {

                            Tasks task = taskToComplete.get();

                            task.setCompleted(true);
                            taskRepo.save(task);

                            System.out.println("Task marked as completed!");

                        } else {
                            System.out.println("Task not found!");
                        }
                        break;

                    // 4. List All Users
                    case 4:
                        List<User> users = userRepo.findAll();

                        System.out.println("\n===== ALL USERS =====");

                        if (users.isEmpty()) {
                            System.out.println("No users found.");
                        } else {
                            for (User u : users) {
                                System.out.println(
                                    "ID: " + u.getId()
                                    + " | Username: " + u.getUsername()
                                    + " | Email: " + u.getEmail()
                                );
                            }
                        }
                        break;

                    // 5. List All Tasks
                    case 5:
                        List<Tasks> tasks = taskRepo.findAll();

                        System.out.println("\n===== ALL TASKS =====");

                        if (tasks.isEmpty()) {
                            System.out.println("No tasks found.");
                        } else {
                            for (Tasks t : tasks) {
                                System.out.println(
                                    "ID: " + t.getId()
                                    + " | Title: " + t.getTitle()
                                    + " | Description: " + t.getDescription()
                                    + " | Completed: " + t.isCompleted()
                                );
                            }
                        }
                        break;

                    // 6. Delete a Task
                    case 6:
                        System.out.print("Enter task ID to delete: ");
                        Long deleteId = sc.nextLong();
                        sc.nextLine();

                        if (taskRepo.existsById(deleteId)) {

                            taskRepo.deleteById(deleteId);

                            System.out.println("Task deleted successfully!");

                        } else {
                            System.out.println("Task not found!");
                        }
                        break;

                    // 0. Exit
                    case 0:
                        System.out.println(
                            "Exiting Task Management System..."
                        );
                        break;

                    default:
                        System.out.println("Invalid choice! Try again.");
                }

            } while (choice != 0);
        };
    }
}
