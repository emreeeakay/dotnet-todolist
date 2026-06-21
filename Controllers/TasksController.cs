using Microsoft.AspNetCore.Mvc;
using deneme.Common.Api;
using deneme.Models;
using deneme.Features.Tasks.Queries.GetTasks;
using deneme.Features.Tasks.Queries.GetTaskById;
using deneme.Features.Tasks.Commands.CreateTask;
using deneme.Features.Tasks.Commands.UpdateTask;
using deneme.Features.Tasks.Commands.DeleteTask;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace deneme.Controllers
{
    public class TasksController : BaseApiController
    {
        // GET: api/tasks
        [HttpGet]
        public async Task<IActionResult> GetTasks(
            [FromQuery] string? status = null,
            [FromQuery] string? priority = null,
            [FromQuery] string? search = null)
        {
            var query = new GetTasksQuery(status, priority, search);
            var result = await Mediator.Send(query);
            return CreateActionResult(result);
        }

        // GET: api/tasks/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetTask(int id)
        {
            var query = new GetTaskByIdQuery(id);
            var result = await Mediator.Send(query);
            return CreateActionResult(result);
        }

        // POST: api/tasks
        [HttpPost]
        public async Task<IActionResult> CreateTask([FromBody] TodoTask task)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ApiResponse<TodoTask>.Failure("Geçersiz model durumu."));
            }

            var command = new CreateTaskCommand(task.Title, task.Description, task.Priority, task.Status, task.DueDate);
            var result = await Mediator.Send(command);

            if (result.IsSuccess)
            {
                return CreatedAtAction(nameof(GetTask), new { id = result.Data!.Id }, result);
            }

            return CreateActionResult(result);
        }

        // PUT: api/tasks/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTask(int id, [FromBody] TodoTask updatedTask)
        {
            if (id != updatedTask.Id)
            {
                return BadRequest(ApiResponse.Failure("ID uyuşmazlığı."));
            }

            if (!ModelState.IsValid)
            {
                return BadRequest(ApiResponse.Failure("Geçersiz model durumu."));
            }

            var command = new UpdateTaskCommand(id, updatedTask.Title, updatedTask.Description, updatedTask.Priority, updatedTask.Status, updatedTask.DueDate);
            var result = await Mediator.Send(command);
            return CreateActionResult(result);
        }

        // DELETE: api/tasks/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var command = new DeleteTaskCommand(id);
            var result = await Mediator.Send(command);
            return CreateActionResult(result);
        }
    }
}

