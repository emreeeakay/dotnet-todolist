using MediatR;
using deneme.Common.Api;
using deneme.Data;
using deneme.Models;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace deneme.Features.Tasks.Commands.CreateTask
{
    public record CreateTaskCommand(
        string Title,
        string Description,
        string Priority,
        string Status,
        DateTime? DueDate
    ) : IRequest<ApiResponse<TodoTask>>;

    public class CreateTaskCommandHandler : IRequestHandler<CreateTaskCommand, ApiResponse<TodoTask>>
    {
        private readonly AppDbContext _context;

        public CreateTaskCommandHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse<TodoTask>> Handle(CreateTaskCommand request, CancellationToken cancellationToken)
        {
            var task = new TodoTask
            {
                Title = request.Title,
                Description = request.Description,
                Priority = string.IsNullOrWhiteSpace(request.Priority) ? "Medium" : request.Priority,
                Status = string.IsNullOrWhiteSpace(request.Status) ? "Todo" : request.Status,
                DueDate = request.DueDate,
                CreatedAt = DateTime.UtcNow
            };

            _context.Tasks.Add(task);
            await _context.SaveChangesAsync(cancellationToken);

            return ApiResponse<TodoTask>.Success(task);
        }
    }
}
