using MediatR;
using deneme.Common.Api;
using deneme.Data;
using System.Threading;
using System.Threading.Tasks;

namespace deneme.Features.Tasks.Commands.DeleteTask
{
    public record DeleteTaskCommand(int Id) : IRequest<ApiResponse>;

    public class DeleteTaskCommandHandler : IRequestHandler<DeleteTaskCommand, ApiResponse>
    {
        private readonly AppDbContext _context;

        public DeleteTaskCommandHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ApiResponse> Handle(DeleteTaskCommand request, CancellationToken cancellationToken)
        {
            var task = await _context.Tasks.FindAsync(new object[] { request.Id }, cancellationToken);

            if (task == null)
            {
                return ApiResponse.Failure($"Task with ID {request.Id} not found.");
            }

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync(cancellationToken);

            return ApiResponse.Success("Task deleted successfully.");
        }
    }
}
