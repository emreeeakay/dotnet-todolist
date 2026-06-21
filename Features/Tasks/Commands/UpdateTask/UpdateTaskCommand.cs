using MediatR;
using Microsoft.EntityFrameworkCore;
using deneme.Common.Api;
using deneme.Data;
using deneme.Models;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace deneme.Features.Tasks.Commands.UpdateTask
{
    public record UpdateTaskCommand(
        int Id,
        string Title,
        string Description,
        string Priority,
        string Status,
        DateTime? DueDate
    ) : IRequest<ApiResponse>;

    public class UpdateTaskCommandHandler : IRequestHandler<UpdateTaskCommand, ApiResponse>
    {
        private readonly AppDbContext _context;

        public UpdateTaskCommandHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse> Handle(UpdateTaskCommand request, CancellationToken cancellationToken)
        {
            var task = await _context.Tasks.FindAsync(new object[] { request.Id }, cancellationToken);

            if (task == null)
            {
                return ApiResponse.Failure($"Task with ID {request.Id} not found.");
            }

            task.Title = request.Title;
            task.Description = request.Description;
            task.Status = request.Status;
            task.Priority = request.Priority;
            task.DueDate = request.DueDate;

            _context.Entry(task).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync(cancellationToken);
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!TaskExists(request.Id))
                {
                    return ApiResponse.Failure($"Task with ID {request.Id} not found.");
                }
                else
                {
                    throw;
                }
            }

            return ApiResponse.Success("Task updated successfully.");
        }

        private bool TaskExists(int id)
        {
            return _context.Tasks.Any(e => e.Id == id);
        }
    }
}
